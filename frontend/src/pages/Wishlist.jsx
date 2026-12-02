import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingCart } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const fetch = async () => {
    try {
      const { data } = await api.get('/wishlist');
      setProducts(data.products);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const remove = async (id) => {
    await api.delete(`/wishlist/${id}`);
    setProducts((p) => p.filter((x) => x._id !== id));
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Wishlist</h1>
      {products.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>Your wishlist is empty.</p>
          <Link to="/products" className="btn-primary mt-4 inline-flex">Browse Products</Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div key={p._id} className="card overflow-hidden">
              <img src={p.imageUrl || 'https://via.placeholder.com/300'} alt={p.name} className="w-full h-40 object-cover" />
              <div className="p-4">
                <Link to={`/products/${p._id}`} className="font-medium hover:text-blue-600">{p.name}</Link>
                <p className="font-bold mt-1">₹{p.price}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => addToCart(p._id)} className="btn-primary text-xs flex-1"><ShoppingCart size={14} /> Cart</button>
                  <button onClick={() => remove(p._id)} className="btn-secondary text-xs"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
