const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort('-createdAt')
      .populate('items.seller', 'name email');

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.seller', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Authorization
    const isOwner = order.user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isSellerOfItem = order.items.some(
      (item) => item.seller && item.seller._id.toString() === req.user._id.toString()
    );

    if (!isOwner && !isAdmin && !isSellerOfItem) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order.',
      });
    }

    // For sales person, minimize unrelated data
    if (req.user.role === 'sales' && !isAdmin) {
      order.items = order.items.filter(
        (item) =>
          item.seller && item.seller._id.toString() === req.user._id.toString()
      );
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSellerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      'items.seller': req.user._id,
      paymentStatus: { $in: ['paid', 'simulated'] },
    })
      .sort('-createdAt')
      .populate('user', 'name email')
      .populate('items.seller', 'name');

    // Filter items to only seller's products
    const filtered = orders.map((order) => {
      const o = order.toObject();
      o.items = o.items.filter(
        (item) =>
          item.seller && item.seller._id.toString() === req.user._id.toString()
      );
      return o;
    });

    res.status(200).json({
      success: true,
      count: filtered.length,
      orders: filtered,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .sort('-createdAt')
      .populate('user', 'name email')
      .populate('items.seller', 'name email');

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const allowed = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
    ];

    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status.',
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAdminStats = async (req, res, next) => {
  try {
    const [
      totalOrders,
      paidOrders,
      totalUsers,
      totalProducts,
      salesAgg,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ paymentStatus: 'paid' }),
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$totalAmount' },
            avgOrderValue: { $avg: '$totalAmount' },
          },
        },
      ]),
    ]);

    const recentOrders = await Order.find({ paymentStatus: 'paid' })
      .sort('-createdAt')
      .limit(5)
      .populate('user', 'name email')
      .select('totalAmount orderStatus createdAt user');

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        paidOrders,
        totalUsers,
        totalProducts,
        totalSales: salesAgg[0]?.totalSales || 0,
        avgOrderValue: Math.round((salesAgg[0]?.avgOrderValue || 0) * 100) / 100,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};
