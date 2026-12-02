import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState('');
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => setProduct(data.product)).catch(console.error);
  }, [id]);

  const handleAdd = async () => {
    if (!isAuthenticated) { setMsg('Please login'); return; }
    try {
      await addToCart(id, qty);
      setMsg('Added to cart!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { setMsg('Please login'); return; }
    try {
      await api.post('/wishlist/add', { productId: id });
      setMsg('Added to wishlist!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    }
  };

  if (!product) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {msg && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">{msg}</div>}
      <div className="card grid md:grid-cols-2 gap-8 p-6">
        <img src={product.imageUrl || 'https://via.placeholder.com/400'} alt={product.name} className="w-full rounded-lg object-cover max-h-96" />
        <div>
          <p className="text-sm text-gray-500">{product.category}</p>
          <h1 className="text-2xl font-bold mt-1">{product.name}</h1>
          <p className="text-3xl font-bold text-blue-600 mt-4">₹{product.price}</p>
          <p className="text-sm text-gray-500 mt-1">Stock: {product.stock}</p>
          <p className="mt-4 text-gray-700">{product.description}</p>
          <p className="mt-2 text-sm text-gray-500">Seller: {product.seller?.name}</p>
          <div className="flex items-center gap-3 mt-6">
            <input type="number" min="1" max={product.stock} value={qty} onChange={(e) => setQty(+e.target.value)} className="input w-20" />
            <button onClick={handleAdd} className="btn-primary"><ShoppingCart size={16} /> Add to Cart</button>
            <button onClick={handleWishlist} className="btn-secondary"><Heart size={16} /></button>
          </div>
          <Link to="/products" className="inline-block mt-4 text-sm text-blue-600 hover:underline">← Back to products</Link>
        </div>
      </div>
    </div>
  );
}
