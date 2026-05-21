import React, { useState } from 'react';
import { Trash2, Plus, Minus, ShoppingBag, CreditCard, CheckCircle } from 'lucide-react';

interface CartItem {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  stock: number;
}

interface CartProps {
  cart: CartItem[];
  onUpdateQuantity: (id: number, delta: number) => void;
  onRemove: (id: number) => void;
  onClearCart: () => void;
  token: string | null;
  setActivePage: (page: string) => void;
}

export default function Cart({ cart, onUpdateQuantity, onRemove, onClearCart, token, setActivePage }: CartProps) {
  const [checkingOut, setCheckingOut] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any>(null);
  const [error, setError] = useState('');

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!token) {
      setError('Sifariş yaratmaq üçün zəhmət olmasa daxil olun');
      setActivePage('login');
      return;
    }

    setCheckingOut(true);
    setError('');

    const items = cart.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
    }));

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Sifariş tamamlanarkən xəta yarandı');
      }

      setOrderSuccess(data);
      onClearCart();
    } catch (err: any) {
      setError(err.message || 'Sifariş xətası');
    } finally {
      setCheckingOut(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 shadow-sm text-center">
        <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4 animate-bounce" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Təbriklər!</h2>
        <p className="text-slate-600 text-sm mb-6">
          Sifarişiniz uğurla qəbul edildi. Sifariş ID: <span className="font-semibold text-slate-900">#{orderSuccess.id}</span>
        </p>
        <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left text-sm text-slate-600 space-y-2">
          <div className="flex justify-between">
            <span>Ümumi Məbləğ:</span>
            <span className="font-bold text-slate-800">{orderSuccess.totalAmount.toFixed(2)} ₼</span>
          </div>
          <div className="flex justify-between">
            <span>Status:</span>
            <span className="text-emerald-600 font-semibold uppercase">{orderSuccess.status}</span>
          </div>
        </div>
        <button
          onClick={() => setActivePage('catalog')}
          className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-lg transition"
        >
          Alış-verişə Davam Et
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <ShoppingBag className="h-16 w-16 text-slate-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-1">Səbətiniz boşdur</h2>
        <p className="text-slate-500 text-sm mb-6">Məhsul kataloquna baxaraq yeni məhsullar əlavə edin.</p>
        <button
          onClick={() => setActivePage('catalog')}
          className="bg-sky-600 hover:bg-sky-700 text-white font-semibold px-6 py-2.5 rounded-lg transition shadow-sm"
        >
          Kataloqa Keç
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Alış-veriş Səbəti</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                />
                <div>
                  <h3 className="font-bold text-slate-800 text-base">{item.name}</h3>
                  <span className="text-slate-500 text-sm">{item.price.toFixed(2)} ₼</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-6">
                {/* Quantity */}
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                  <button
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="p-2 hover:bg-slate-150 transition text-slate-600"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 font-bold text-slate-800 text-sm">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="p-2 hover:bg-slate-150 transition text-slate-600"
                    disabled={item.quantity >= item.stock}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right sm:min-w-24">
                  <span className="font-bold text-slate-800 text-base">
                    {(item.price * item.quantity).toFixed(2)} ₼
                  </span>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => onRemove(item.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm h-fit space-y-6">
          <h2 className="text-xl font-bold text-slate-800">Sifarişin Xülasəsi</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Ara Məbləğ:</span>
              <span className="font-semibold text-slate-800">{totalAmount.toFixed(2)} ₼</span>
            </div>
            <div className="flex justify-between">
              <span>Çatdırılma:</span>
              <span className="text-emerald-600 font-semibold">Pulsuz</span>
            </div>
            <hr className="border-slate-100" />
            <div className="flex justify-between text-base font-bold text-slate-800">
              <span>Ümumi Məbləğ:</span>
              <span className="text-lg text-sky-600">{totalAmount.toFixed(2)} ₼</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={checkingOut}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-sm hover:shadow"
          >
            {checkingOut ? (
              <span>Sifariş edilir...</span>
            ) : (
              <>
                <CreditCard className="h-5 w-5" />
                <span>Sifarişi Tamamla</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
