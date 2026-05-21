import React from 'react';
import { ShoppingCart, LogOut, Shield, ShoppingBag, User } from 'lucide-react';

interface NavbarProps {
  activePage: string;
  setActivePage: (page: string) => void;
  cartCount: number;
  user: any;
  onLogout: () => void;
}

export default function Navbar({ activePage, setActivePage, cartCount, user, onLogout }: NavbarProps) {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <button 
              onClick={() => setActivePage('catalog')}
              className="flex items-center gap-2 text-2xl font-bold text-sky-600 hover:text-sky-700 transition"
            >
              <ShoppingBag className="h-8 w-8 text-sky-600" />
              <span>MegaStore</span>
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={() => setActivePage('catalog')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                activePage === 'catalog'
                  ? 'bg-sky-50 text-sky-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Katalog
            </button>

            {user?.role === 'admin' && (
              <button
                onClick={() => setActivePage('admin')}
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1.5 transition ${
                  activePage === 'admin'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Shield className="h-4 w-4" />
                Admin Panel
              </button>
            )}
          </div>

          {/* User Controls and Cart */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActivePage('cart')}
              className="relative p-2 text-slate-600 hover:text-sky-600 transition"
            >
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <div className="flex flex-col items-end text-xs">
                  <span className="font-semibold text-slate-800 flex items-center gap-1">
                    <User className="h-3 w-3 text-slate-500" /> {user.name}
                  </span>
                  <span className="text-slate-500 capitalize">{user.role}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                  title="Çıxış"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setActivePage('login')}
                className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm"
              >
                Daxil Ol
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Mobile Tabs */}
      <div className="md:hidden flex border-t border-slate-100 justify-around py-2 bg-slate-50 text-slate-600">
        <button
          onClick={() => setActivePage('catalog')}
          className={`text-xs font-semibold py-1 px-3 rounded ${activePage === 'catalog' ? 'text-sky-600 bg-sky-50' : ''}`}
        >
          Katalog
        </button>
        {user?.role === 'admin' && (
          <button
            onClick={() => setActivePage('admin')}
            className={`text-xs font-semibold py-1 px-3 rounded flex items-center gap-1 ${activePage === 'admin' ? 'text-amber-700 bg-amber-50' : ''}`}
          >
            <Shield className="h-3 w-3" /> Admin
          </button>
        )}
      </div>
    </nav>
  );
}
