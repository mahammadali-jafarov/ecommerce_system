import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Catalog from './pages/Catalog';
import Cart from './pages/Cart';
import AdminDashboard from './pages/AdminDashboard';
import Auth from './pages/Auth';

export default function App() {
  const [activePage, setActivePage] = useState<string>('catalog');
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<any>(null);
  const [cart, setCart] = useState<any[]>([]);

  // Local storage cart load
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Save cart to local storage when it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Load user profile on mount / token change
  useEffect(() => {
    if (token) {
      fetch('/api/auth/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => {
          if (!res.ok) {
            throw new Error('Token expired or invalid');
          }
          return res.json();
        })
        .then((data) => {
          setUser(data);
        })
        .catch(() => {
          handleLogout();
        });
    } else {
      setUser(null);
    }
  }, [token]);

  const handleAuthSuccess = (newToken: string, newUser: any) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setActivePage('catalog');
  };

  const handleAddToCart = (product: any) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`Stok limiti keçildi! Maksimum ${product.stock} ədəd əlavə edə bilərsiniz.`);
          return prevCart;
        }
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (id: number, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id) {
            const nextQuantity = item.quantity + delta;
            return { ...item, quantity: nextQuantity };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (id: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Cart total count
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Render Page Helper
  const renderPage = () => {
    switch (activePage) {
      case 'catalog':
        return <Catalog onAddToCart={handleAddToCart} />;
      case 'cart':
        return (
          <Cart
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemove={handleRemoveFromCart}
            onClearCart={handleClearCart}
            token={token}
            setActivePage={setActivePage}
          />
        );
      case 'admin':
        return user?.role === 'admin' ? (
          <AdminDashboard token={token} />
        ) : (
          <Catalog onAddToCart={handleAddToCart} />
        );
      case 'login':
        return <Auth onAuthSuccess={handleAuthSuccess} setActivePage={setActivePage} />;
      default:
        return <Catalog onAddToCart={handleAddToCart} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        cartCount={cartCount}
        user={user}
        onLogout={handleLogout}
      />
      <main className="flex-grow">{renderPage()}</main>
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} MegaStore E-commerce MVP. Bütün hüquqlar qorunur.</p>
      </footer>
    </div>
  );
}
