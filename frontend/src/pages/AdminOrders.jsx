import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders/admin/all').then(({ data }) => setOrders(data.orders)).catch(console.error);
  }, []);

  const updateStatus = async (id, orderStatus) => {
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { orderStatus });
      setOrders((o) => o.map((x) => (x._id === id ? data.order : x)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">All Orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <div key={o._id} className="card p-4">
            <div className="flex justify-between">
              <div>
                <p className="font-medium">#{o._id.slice(-8)} — {o.user?.name || 'User'}</p>
                <p className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">₹{o.totalAmount}</p>
                <p className="text-xs">{o.paymentStatus === 'simulated' ? 'demo payment' : o.paymentStatus}</p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <select className="input w-40 text-xs" value={o.orderStatus} onChange={(e) => updateStatus(o._id, e.target.value)}>
                {['pending','confirmed','processing','shipped','delivered','cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
