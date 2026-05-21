import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { Search, Loader2 } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
}

interface CatalogProps {
  onAddToCart: (product: Product) => void;
}

export default function Catalog({ onAddToCart }: CatalogProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Hamısı');

  const categories = ['Hamısı', 'Elektronika', 'Geyim', 'Aksesuar'];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/products');
      if (!response.ok) {
        throw new Error('Məhsulları yükləmək mümkün olmadı');
      }
      const data = await response.json();
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Məlumat alınarkən xəta baş verdi');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'Hamısı' || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-sky-600 to-sky-800 rounded-2xl p-8 md:p-12 text-white shadow-lg mb-8 relative overflow-hidden">
        <div className="relative z-10 max-w-lg">
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight">Ən Yaxşı Məhsullar Bir Ünvanda!</h1>
          <p className="text-sky-100 text-sm md:text-base leading-relaxed">
            Kateqoriyaları araşdırın, keyfiyyətli məhsulları ən münasib qiymətə sifariş edin.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none text-9xl font-bold select-none pr-10 pb-5">
          STORE
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        {/* Category chips */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                selectedCategory === category
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md w-full md:w-80">
          <input
            type="text"
            placeholder="Məhsul axtar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 shadow-sm"
          />
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-10 w-10 text-sky-600 animate-spin mb-4" />
          <p className="text-slate-500 font-medium">Məhsullar yüklənir...</p>
        </div>
      ) : error ? (
        <div className="text-center py-10 bg-red-50 text-red-600 rounded-xl border border-red-200">
          <p>{error}</p>
          <button onClick={fetchProducts} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700">
            Yenidən cəhd et
          </button>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-500 text-lg font-semibold">Məhsul tapılmadı.</p>
          <p className="text-slate-400 text-sm mt-1">Fərqli açar sözləri və ya kateqoriyalar sınayın.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
