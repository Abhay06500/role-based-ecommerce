import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, loading } = useCart();

  if (loading) return <div className="text-center py-20">Loading cart...</div>;

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Your Cart is Empty</h1>
        <Link to="/products" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>
      <div className="space-y-4">
        {cart.items.map((item) => (
          <div key={item.product._id} className="card p-4 flex gap-4 items-center">
            <img src={item.product.imageUrl || 'https://via.placeholder.com/80'} alt="" className="w-20 h-20 object-cover rounded" />
            <div className="flex-1">
              <Link to={`/products/${item.product._id}`} className="font-medium hover:text-blue-600">{item.product.name}</Link>
              <p className="text-sm text-gray-500">₹{item.product.price} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-1 border rounded" onClick={() => updateQuantity(item.product._id, Math.max(1, item.quantity - 1))}><Minus size={14} /></button>
              <span className="w-8 text-center">{item.quantity}</span>
              <button className="p-1 border rounded" onClick={() => updateQuantity(item.product._id, item.quantity + 1)}><Plus size={14} /></button>
            </div>
            <p className="font-semibold w-24 text-right">₹{(item.product.price * item.quantity).toFixed(2)}</p>
            <button onClick={() => removeFromCart(item.product._id)} className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
          </div>
        ))}
      </div>
      <div className="mt-6 card p-4 flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-500">{cart.itemCount} items</p>
          <p className="text-xl font-bold">Total: ₹{cart.total.toFixed(2)}</p>
        </div>
        <Link to="/checkout" className="btn-primary">Proceed to Checkout</Link>
      </div>
    </div>
  );
}
