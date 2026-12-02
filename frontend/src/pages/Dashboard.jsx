import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [sellerOrders, setSellerOrders] = useState([]);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/orders/admin/stats').then(({ data }) => setStats(data.stats)).catch(console.error);
    } else {
      api.get('/orders/seller').then(({ data }) => setSellerOrders(data.orders)).catch(console.error);
    }
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard — {user?.role}</h1>

      {user?.role === 'admin' && stats && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card p-4"><p className="text-sm text-gray-500">Total Sales</p><p className="text-2xl font-bold">₹{stats.totalSales?.toFixed(2)}</p></div>
          <div className="card p-4"><p className="text-sm text-gray-500">Paid Orders</p><p className="text-2xl font-bold">{stats.paidOrders}</p></div>
          <div className="card p-4"><p className="text-sm text-gray-500">Users</p><p className="text-2xl font-bold">{stats.totalUsers}</p></div>
          <div className="card p-4"><p className="text-sm text-gray-500">Products</p><p className="text-2xl font-bold">{stats.totalProducts}</p></div>
        </div>
      )}

      {user?.role === 'sales' && (
        <div className="card p-4 mb-6">
          <p className="text-sm text-gray-500">Orders containing your products</p>
          <p className="text-2xl font-bold">{sellerOrders.length}</p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link to="/my-products" className="btn-primary">My Products</Link>
        <Link to="/products/new" className="btn-secondary">Add Product</Link>
        {user?.role === 'admin' && (
          <>
            <Link to="/admin/users" className="btn-secondary">Manage Users</Link>
            <Link to="/admin/orders" className="btn-secondary">All Orders</Link>
          </>
        )}
      </div>
    </div>
  );
}
