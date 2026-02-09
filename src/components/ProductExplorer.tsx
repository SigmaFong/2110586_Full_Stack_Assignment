import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import debounce from 'lodash/debounce';
import { Search, RefreshCw, PackageSearch } from 'lucide-react';

// Interface สำหรับข้อมูลสินค้า
interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  thumbnail: string;
}

const ProductExplorer = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ฟังก์ชัน Fetch ข้อมูล (C1, C4)
  const fetchProducts = async (query: string = '') => {
    setLoading(true);
    setError(null);
    try {
      const url = query 
        ? `https://dummyjson.com/products/search?q=${query}`
        : 'https://dummyjson.com/products';
      
      const response = await axios.get(url);
      setProducts(response.data.products);
    } catch {
      setError('Failed to fetch products. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  // C2 & C5: Debouncing Logic ด้วย useCallback
  const debouncedFetch = useCallback(
    debounce((query: string) => {
      fetchProducts(query);
    }, 600),
    []
  );

  // C1: First Load & C5: Cleanup Function
  useEffect(() => {
    if (searchTerm === '') {
      fetchProducts();
    } else {
      debouncedFetch(searchTerm);
    }

    // Cleanup: ยกเลิกการทำงานที่ค้างอยู่เมื่อ Component unmount หรือ searchTerm เปลี่ยน (C5)
    return () => {
      debouncedFetch.cancel();
    };
  }, [searchTerm, debouncedFetch]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">Product Explorer</h1>

      {/* Search Input */}
      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
          placeholder="Search products by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* C4: Error State */}
      {error && (
        <div className="text-center py-10 bg-red-50 rounded-xl border border-red-200">
          <p className="text-red-600 mb-4 font-medium">{error}</p>
          <button 
            onClick={() => fetchProducts(searchTerm)}
            className="flex items-center mx-auto px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            <RefreshCw size={18} className="mr-2" /> Retry
          </button>
        </div>
      )}

      {/* C3: Skeleton Loading UX & Product List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          // แสดง Skeleton 8 ช่อง (C3)
          [...Array(8)].map((_, i) => <SkeletonCard key={i} />)
        ) : products.length > 0 ? (
          products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : null}
      </div>

      {/* C4: Empty State */}
      {!loading && !error && products.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <PackageSearch size={64} className="mx-auto mb-4 text-gray-300" />
          <p className="text-xl italic">No products found for "{searchTerm}"</p>
        </div>
      )}
    </div>
  );
};

// --- Sub-Components ---

// C1: Product Card Component
const ProductCard = ({ product }: { product: Product }) => (
  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
    <div className="h-48 overflow-hidden bg-gray-100">
      <img src={product.thumbnail} alt={product.title} className="w-full h-full object-cover" />
    </div>
    <div className="p-4">
      <span className="text-xs font-semibold px-2 py-1 bg-blue-100 text-blue-700 rounded-full uppercase">
        {product.category}
      </span>
      <h3 className="font-bold text-gray-800 mt-2 truncate" title={product.title}>{product.title}</h3>
      <p className="text-xl font-bold text-green-600 mt-2">${product.price.toLocaleString()}</p>
    </div>
  </div>
);

// C3: Skeleton Card Component
const SkeletonCard = () => (
  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden animate-pulse">
    <div className="h-48 bg-gray-300" />
    <div className="p-4 space-y-3">
      <div className="h-4 w-1/4 bg-gray-300 rounded" />
      <div className="h-6 w-3/4 bg-gray-300 rounded" />
      <div className="h-6 w-1/2 bg-gray-300 rounded" />
    </div>
  </div>
);

export default ProductExplorer;