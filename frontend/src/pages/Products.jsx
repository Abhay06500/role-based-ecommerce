import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Toys', 'Other'];
const SEARCH_DEBOUNCE_MS = 300;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [appliedFilters, setAppliedFilters] = useState({
    keyword: '',
    category: '',
    minPrice: '',
    maxPrice: '',
  });
  const [error, setError] = useState('');
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const debouncedKeyword = keyword.trim();
    if (debouncedKeyword === appliedFilters.keyword) return;

    const timeout = window.setTimeout(() => {
      setPage(1);
      setAppliedFilters((current) =>
        current.keyword === debouncedKeyword
          ? current
          : { ...current, keyword: debouncedKeyword }
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeout);
  }, [keyword, appliedFilters.keyword]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      const params = new URLSearchParams();
      if (appliedFilters.keyword) params.set('keyword', appliedFilters.keyword);
      if (appliedFilters.category) params.set('category', appliedFilters.category);
      if (appliedFilters.minPrice) params.set('minPrice', appliedFilters.minPrice);
      if (appliedFilters.maxPrice) params.set('maxPrice', appliedFilters.maxPrice);
      params.set('page', page);
      params.set('limit', 12);
      try {
        const { data } = await api.get(`/products?${params}`, { signal: controller.signal });
        setProducts(data.products);
        setPages(data.pages);
      } catch (err) {
        if (err.code !== 'ERR_CANCELED') {
          console.error(err);
          setError(err.response?.data?.message || 'Unable to load products. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchProducts();
    return () => controller.abort();
  }, [page, appliedFilters]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({
      keyword: keyword.trim(),
      category,
      minPrice,
      maxPrice,
    });
  };

  const handleAdd = async (id) => {
    if (!isAuthenticated) {
      setMsg('Please login to add to cart');
      return;
    }
    try {
      await addToCart(id, 1);
      setMsg('Added to cart!');
      setTimeout(() => setMsg(''), 2000);
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Products</h1>
      {msg && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">{msg}</div>}
      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      <form onSubmit={handleSearch} className="card p-4 mb-6 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs text-gray-500">Search</label>
          <div className="relative">
            <input className="input pl-9 " value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search products..." />
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500">Category</label>
          <select className="input" value={category} onChange={(e) => {
            const value = e.target.value;
            setCategory(value);
            setPage(1);
            setAppliedFilters((current) => ({ ...current, category: value }));
          }}>
            <option value="">All</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500">Min Price</label>
          <input type="number" className="input w-24" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-gray-500">Max Price</label>
          <input type="number" className="input w-24" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary"><Filter size={16} /> Filter</button>
      </form>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-gray-500">No products found. Try different filters or seed the database.</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p._id} className="card overflow-hidden hover:shadow-md transition">
                <Link to={`/products/${p._id}`}>
                  <img src={p.imageUrl || 'https://via.placeholder.com/300'} alt={p.name} className="w-full h-48 object-cover" />
                </Link>
                <div className="p-4">
                  <Link to={`/products/${p._id}`} className="font-medium hover:text-blue-600 line-clamp-1">{p.name}</Link>
                  <p className="text-xs text-gray-500 mt-1">{p.category}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-lg">₹{p.price}</span>
                    <button onClick={() => handleAdd(p._id)} className="btn-primary text-xs px-3 py-1.5">Add to Cart</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
              <span className="px-4 py-2 text-sm">Page {page} of {pages}</span>
              <button className="btn-secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
