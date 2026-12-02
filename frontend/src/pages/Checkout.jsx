import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoPaymentStatus, setDemoPaymentStatus] = useState('');
  const [address, setAddress] = useState({ street: '', city: '', state: '', zip: '' });

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePay = async () => {
    if (!cart.items.length) {
      setError('Cart is empty');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/payments/create-order', { shippingAddress: address });

      if (data.demoMode) {
        setDemoPaymentStatus('processing');
        await new Promise((resolve) => window.setTimeout(resolve, 1800));
        await api.post('/payments/demo-complete', { orderId: data.orderId });
        setDemoPaymentStatus('success');
        await fetchCart();
        await new Promise((resolve) => window.setTimeout(resolve, 700));
        navigate('/orders');
        return;
      }

      const ok = await loadRazorpay();
      if (!ok) throw new Error('Razorpay SDK failed to load');

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'ShopHub',
        description: 'Order Payment',
        order_id: data.razorpayOrderId,
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await fetchCart();
            navigate('/orders');
          } catch (err) {
            setError(err.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#2563eb' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => setError('Payment failed. Please try again.'));
      rzp.open();
    } catch (err) {
      setDemoPaymentStatus('');
      setError(err.response?.data?.message || err.message || 'Checkout failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!cart.items?.length) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">Cart is empty</p>
        <button onClick={() => navigate('/products')} className="btn-primary">Browse Products</button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      <div className="card p-6 space-y-4">
        <div>
          <p className="text-sm text-gray-500">Order Total</p>
          <p className="text-2xl font-bold">₹{cart.total.toFixed(2)}</p>
          <p className="text-xs text-gray-400">{cart.itemCount} items</p>
        </div>
        <div className="space-y-3">
          <h3 className="font-medium">Shipping Address (optional)</h3>
          <input className="input" placeholder="Street" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            <input className="input" placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
          </div>
          <input className="input" placeholder="ZIP" value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })} />
        </div>
        <button onClick={handlePay} disabled={loading} className="btn-primary w-full">
          {loading ? 'Processing...' : 'Pay with Razorpay'}
        </button>
        <p className="text-xs text-amber-700 text-center">
          Demo checkout only. No real payment will be taken.
        </p>
      </div>
      {demoPaymentStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-8 text-center shadow-xl">
            <p className="mb-6 text-lg font-semibold text-gray-900">Razorpay-style demo checkout</p>
            {demoPaymentStatus === 'processing' ? (
              <>
                <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                <p className="font-medium text-gray-800">Processing your demo payment...</p>
                <p className="mt-2 text-sm text-gray-500">This is a simulation. No money is being charged.</p>
              </>
            ) : (
              <>
                <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">OK</div>
                <p className="font-medium text-green-700">Demo payment successful</p>
                <p className="mt-2 text-sm text-gray-500">No real payment was made. Redirecting to your orders...</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
