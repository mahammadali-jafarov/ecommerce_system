import React from 'react';
import { ShoppingCart } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition duration-300">
      {/* Product Image */}
      <div className="relative aspect-square bg-slate-100 overflow-hidden group">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <span className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
          {product.category}
        </span>
      </div>

      {/* Product Content */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-slate-800 line-clamp-1 mb-1" title={product.name}>
          {product.name}
        </h3>
        <p className="text-slate-500 text-sm line-clamp-2 mb-4 flex-grow">
          {product.description}
        </p>

        {/* Stock status */}
        <div className="mb-4">
          {isOutOfStock ? (
            <span className="inline-block text-xs bg-red-50 text-red-600 font-semibold px-2 py-0.5 rounded">
              Stokda yoxdur
            </span>
          ) : isLowStock ? (
            <span className="inline-block text-xs bg-amber-50 text-amber-700 font-semibold px-2 py-0.5 rounded">
              Tələsin! Son {product.stock} ədəd
            </span>
          ) : (
            <span className="inline-block text-xs bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded">
              Stokda: {product.stock} ədəd
            </span>
          )}
        </div>

        {/* Price and Action */}
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-extrabold text-slate-900">
            {product.price.toFixed(2)} ₼
          </span>
          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm hover:shadow'
            }`}
          >
            <ShoppingCart className="h-4 w-4" />
            Səbətə
          </button>
        </div>
      </div>
    </div>
  );
}
