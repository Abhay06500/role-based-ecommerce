import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import api from '../api/axios';

export default function MyProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    api.get('/products/my').then(({ data }) => setProducts(data.products)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((p) => p.filter((x) => x._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Products</h1>
        <Link to="/products/new" className="btn-primary">Add Product</Link>
      </div>
      {products.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No products yet. <Link to="/products/new" className="text-blue-600">Create one</Link></p>
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p._id} className="card p-4 flex items-center gap-4">
              <img src={p.imageUrl || 'https://via.placeholder.com/60'} alt="" className="w-16 h-16 object-cover rounded" />
              <div className="flex-1">
                <p className="font-medium">{p.name}</p>
                <p className="text-sm text-gray-500">₹{p.price} · Stock: {p.stock} · {p.category}</p>
              </div>
              <Link to={`/products/edit/${p._id}`} className="btn-secondary text-xs"><Pencil size={14} /></Link>
              <button onClick={() => handleDelete(p._id)} className="btn-danger text-xs"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
