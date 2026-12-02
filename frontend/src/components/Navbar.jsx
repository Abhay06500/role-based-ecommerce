import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, User, LogOut, Package, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-blue-100 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-xl font-bold text-blue-600">ShopHub</Link>
            <div className="hidden md:flex gap-1">
              <NavLink to="/products" className={linkClass}>Products</NavLink>
              {isAuthenticated && (user?.role === 'admin' || user?.role === 'sales') && (
                <>
                  <NavLink to="/my-products" className={linkClass}>My Products</NavLink>
                  <NavLink to="/products/new" className={linkClass}>Add Product</NavLink>
                  <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
                </>
              )}
              {user?.role === 'admin' && (
                <>
                  <NavLink to="/admin/users" className={linkClass}>Users</NavLink>
                  <NavLink to="/admin/orders" className={linkClass}>All Orders</NavLink>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/wishlist" className="p-2 text-gray-600 hover:text-blue-600 relative">
                  <Heart size={20} />
                </Link>
                <Link to="/cart" className="p-2 text-gray-600 hover:text-blue-600 relative">
                  <ShoppingCart size={20} />
                  {cart.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cart.itemCount}
                    </span>
                  )}
                </Link>
                <Link to="/orders" className="p-2 text-gray-600 hover:text-blue-600">
                  <Package size={20} />
                </Link>
                <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
                  <User size={16} />
                  <span>{user?.name}</span>
                  <span className="text-xs bg-gray-100 px-2 py-0.5 rounded capitalize">{user?.role}</span>
                </div>
                <button onClick={handleLogout} className="p-2 text-gray-600 hover:text-red-600" title="Logout">
                  <LogOut size={20} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Register</Link>
              </>
            )}
            <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t px-4 py-3 space-y-1">
          <NavLink to="/products" className={linkClass} onClick={() => setOpen(false)}>Products</NavLink>
          {isAuthenticated && (user?.role === 'admin' || user?.role === 'sales') && (
            <>
              <NavLink to="/my-products" className={linkClass} onClick={() => setOpen(false)}>My Products</NavLink>
              <NavLink to="/products/new" className={linkClass} onClick={() => setOpen(false)}>Add Product</NavLink>
              <NavLink to="/dashboard" className={linkClass} onClick={() => setOpen(false)}>Dashboard</NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
