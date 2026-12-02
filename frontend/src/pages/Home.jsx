import { Link } from 'react-router-dom';
import { ShoppingBag, Shield, Truck } from 'lucide-react';

export default function Home() {
  return (
    <div>
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Welcome to ShopHub</h1>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            A full-featured role-based e-commerce platform with secure payments, product management, and multi-role access control.
          </p>
          <Link to="/products" className="inline-flex items-center gap-2 bg-white text-blue-700 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition">
            <ShoppingBag size={20} /> Browse Products
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16 grid md:grid-cols-3 gap-8">
        <div className="card p-6 text-center">
          <Shield className="mx-auto text-blue-600 mb-3" size={32} />
          <h3 className="font-semibold text-lg mb-2">Role-Based Access</h3>
          <p className="text-gray-600 text-sm">Admin, Sales Person and User roles with backend-enforced permissions.</p>
        </div>
        <div className="card p-6 text-center">
          <ShoppingBag className="mx-auto text-blue-600 mb-3" size={32} />
          <h3 className="font-semibold text-lg mb-2">Secure Checkout</h3>
          <p className="text-gray-600 text-sm">Razorpay test-mode payments with server-side signature verification.</p>
        </div>
        <div className="card p-6 text-center">
          <Truck className="mx-auto text-blue-600 mb-3" size={32} />
          <h3 className="font-semibold text-lg mb-2">Full Order Lifecycle</h3>
          <p className="text-gray-600 text-sm">Cart, wishlist, order history and role-specific dashboards.</p>
        </div>
      </section>
    </div>
  );
}
