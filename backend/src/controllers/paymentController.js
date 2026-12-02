const crypto = require('crypto');
const Razorpay = require('razorpay');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Order = require('../models/Order');
const mongoose = require('mongoose');

const hasRazorpayCredentials = () => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  const isPlaceholder = (value) =>
    !value || /^(your|replace|placeholder|changeme|example)/i.test(value) || /\.{3,}$/.test(value);
  return /^rzp_(test|live)_/.test(keyId) && !isPlaceholder(keyId) && !isPlaceholder(keySecret);
};

const decrementOrderStock = async (order, session) => {
  for (const item of order.items) {
    const product = await Product.findById(item.product).session(session);
    if (!product || product.stock < item.quantity) {
      return item.name;
    }
    product.stock -= item.quantity;
    await product.save({ session });
  }
  return null;
};

const getRazorpayInstance = () => {
  if (!hasRazorpayCredentials()) {
    throw new Error('Razorpay credentials not configured');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID.trim(),
    key_secret: process.env.RAZORPAY_KEY_SECRET.trim(),
  });
};

exports.createOrder = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate({
      path: 'items.product',
      select: 'name price stock isActive imageUrl seller',
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty.',
      });
    }

    // Validate stock and recalculate total from DB prices
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;
      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Product "${product?.name || 'Unknown'}" is no longer available.`,
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Only ${product.stock} left.`,
        });
      }

      totalAmount += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        seller: product.seller,
        name: product.name,
        unitPrice: product.price,
        quantity: item.quantity,
        imageUrl: product.imageUrl || '',
      });
    }

    totalAmount = Math.round(totalAmount * 100) / 100; // ensure 2 decimals
    const amountInPaise = Math.round(totalAmount * 100);

    if (amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: 'Minimum order amount is ₹1.',
      });
    }

    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const demoMode = !hasRazorpayCredentials();

    let razorpayOrderId;
    if (demoMode) {
      razorpayOrderId = `demo_${crypto.randomBytes(12).toString('hex')}`;
    } else {
      const razorpay = getRazorpayInstance();
      const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `rcpt_${req.user._id.toString().slice(-8)}_${Date.now()}`,
        notes: {
          userId: req.user._id.toString(),
        },
      });
      razorpayOrderId = razorpayOrder.id;
    }

    // Create pending order in DB
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      currency: 'INR',
      razorpayOrderId,
      paymentStatus: 'pending',
      orderStatus: 'pending',
      shippingAddress: req.body.shippingAddress || {},
    });

    res.status(200).json({
      success: true,
      orderId: order._id,
      razorpayOrderId,
      amount: amountInPaise,
      currency: 'INR',
      keyId: demoMode ? null : keyId,
      demoMode,
    });
  } catch (error) {
    console.error('Create order error:', error);
    next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification data.',
      });
    }

    if (!hasRazorpayCredentials()) {
      await session.abortTransaction();
      return res.status(503).json({
        success: false,
        message: 'Razorpay payment verification is not configured.',
      });
    }

    // Verify HMAC signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Payment verification failed.',
      });
    }

    // Find the order
    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
    }).session(session);

    if (!order) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Idempotency: already paid
    if (order.paymentStatus === 'paid') {
      await session.abortTransaction();
      return res.status(200).json({
        success: true,
        message: 'Payment already verified.',
        order,
      });
    }

    const insufficientItem = await decrementOrderStock(order, session);
    if (insufficientItem) {
      await session.abortTransaction();
      order.paymentStatus = 'failed';
      await order.save({ session: null });
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for "${insufficientItem}" at time of payment confirmation.`,
      });
    }

    // Update order
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    order.paymentStatus = 'paid';
    order.orderStatus = 'confirmed';
    order.verifiedAt = new Date();
    await order.save({ session });

    // Clear cart
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] },
      { session }
    );

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: 'Payment verified and order confirmed.',
      order,
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Verify payment error:', error);
    next(error);
  } finally {
    session.endSession();
  }
};

exports.completeDemoPayment = async (req, res, next) => {
  if (hasRazorpayCredentials()) {
    return res.status(403).json({
      success: false,
      message: 'Demo payments are only available when Razorpay credentials are not configured.',
    });
  }
  if (!mongoose.isValidObjectId(req.body.orderId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid order ID is required.',
    });
  }

  let claimedOrder = null;
  const reservedItems = [];
  let previousCart = null;
  let paymentCompleted = false;
  try {
    const existingOrder = await Order.findOne({
      _id: req.body.orderId,
      user: req.user._id,
    });

    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    if (existingOrder.paymentStatus === 'simulated') {
      return res.status(200).json({
        success: true,
        message: 'Demo payment was already simulated. No money was charged.',
        order: existingOrder,
      });
    }

    if (existingOrder.paymentStatus !== 'pending' || !existingOrder.razorpayOrderId.startsWith('demo_')) {
      return res.status(400).json({
        success: false,
        message: 'This order is not eligible for demo payment.',
      });
    }

    claimedOrder = await Order.findOneAndUpdate(
      {
        _id: existingOrder._id,
        user: req.user._id,
        paymentStatus: 'pending',
        razorpayOrderId: /^demo_/,
      },
      { $set: { paymentStatus: 'processing' } },
      { new: true }
    );

    if (!claimedOrder) {
      const currentOrder = await Order.findById(existingOrder._id);
      if (currentOrder?.paymentStatus === 'simulated') {
        return res.status(200).json({
          success: true,
          message: 'Demo payment was already simulated. No money was charged.',
          order: currentOrder,
        });
      }
      return res.status(409).json({
        success: false,
        message: 'This demo payment is already being processed. Please try again shortly.',
      });
    }

    for (const item of claimedOrder.items) {
      const result = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (!result.modifiedCount) {
        const error = new Error(`Insufficient stock for "${item.name}" at time of payment confirmation.`);
        error.code = 'INSUFFICIENT_STOCK';
        throw error;
      }
      reservedItems.push(item);
    }

    previousCart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] },
      { new: false }
    );

    const order = await Order.findOneAndUpdate(
      { _id: claimedOrder._id, paymentStatus: 'processing' },
      {
        $set: {
          paymentStatus: 'simulated',
          orderStatus: 'confirmed',
          verifiedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );
    if (!order) {
      throw new Error('Unable to confirm demo payment.');
    }
    paymentCompleted = true;

    res.status(200).json({
      success: true,
      message: 'Demo payment simulated successfully. No money was charged.',
      order,
    });
  } catch (error) {
    console.error('Demo payment error:', error);
    if (claimedOrder && !paymentCompleted) {
      try {
        for (const item of reservedItems) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } }
          );
        }
        if (previousCart) {
          await Cart.updateOne(
            { _id: previousCart._id },
            { $set: { items: previousCart.items } }
          );
        }
        await Order.updateOne(
          { _id: claimedOrder._id, paymentStatus: 'processing' },
          { $set: { paymentStatus: error.code === 'INSUFFICIENT_STOCK' ? 'failed' : 'pending' } }
        );
      } catch (rollbackError) {
        console.error('Demo payment rollback error:', rollbackError);
        return next(rollbackError);
      }
    }
    if (error.code === 'INSUFFICIENT_STOCK') {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
};
