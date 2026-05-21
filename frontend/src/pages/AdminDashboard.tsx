import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Loader2, Package, ShoppingCart, RefreshCw } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
}

interface Order {
  id: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
  items: {
    id: number;
    quantity: number;
    price: number;
    product: {
      name: string;
    };
  }[];
}

interface AdminDashboardProps {
  token: string | null;
}

export default function AdminDashboard({ token }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  
  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productForm, setProductForm] = useState({
    id: null as number | null,
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    category: 'Elektronika',
    stock: '',
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchProducts();
      fetchOrders();
    }
  }, [token]);

  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (response.ok) setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const response = await fetch('/api/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!productForm.name || !productForm.price || !productForm.category || productForm.stock === '') {
      setFormError('Zəhmət olmasa bütün vacib xanaları doldurun');
      return;
    }

    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: parseFloat(productForm.price),
      imageUrl: productForm.imageUrl || undefined,
      category: productForm.category,
      stock: parseInt(productForm.stock),
    };

    const isEdit = productForm.id !== null;
    const url = isEdit ? `/api/products/${productForm.id}` : '/api/products';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Məhsul saxlanılarkən xəta yarandı');
      }

      setFormSuccess(isEdit ? 'Məhsul uğurla yeniləndi!' : 'Yeni məhsul uğurla əlavə edildi!');
      resetForm();
      fetchProducts();
    } catch (err: any) {
      setFormError(err.message || 'Server xətası');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!window.confirm('Bu məhsulu silmək istədiyinizdən əminsiniz?')) return;

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Məhsul silinə bilmədi');
      }

      fetchProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleEditProduct = (product: Product) => {
    setProductForm({
      id: product.id as any,
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      imageUrl: product.imageUrl,
      category: product.category,
      stock: product.stock.toString(),
    });
    setFormError('');
    setFormSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setProductForm({
      id: null,
      name: '',
      description: '',
      price: '',
      imageUrl: '',
      category: 'Elektronika',
      stock: '',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'products' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Package className="h-4 w-4" /> Məhsul İdarəsi
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'orders' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ShoppingCart className="h-4 w-4" /> Sifarişlər
          </button>
        </div>
      </div>

      {activeTab === 'products' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              {productForm.id ? <Edit className="h-5 w-5 text-amber-500" /> : <Plus className="h-5 w-5 text-sky-500" />}
              {productForm.id ? 'Məhsulu Yenilə' : 'Yeni Məhsul Əlavə Et'}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {formError && <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs font-semibold">{formError}</div>}
              {formSuccess && <div className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded-lg text-xs font-semibold">{formSuccess}</div>}

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Məhsulun Adı *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="Məs. Nike Air Max"
                  className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Təsvir</label>
                <textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Məhsul haqqında ətraflı məlumat..."
                  rows={3}
                  className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Qiymət *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="250.00"
                    className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Stok Sayı *</label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    placeholder="20"
                    className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Kateqoriya *</label>
                <select
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="Elektronika">Elektronika</option>
                  <option value="Geyim">Geyim</option>
                  <option value="Aksesuar">Aksesuar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Şəkil Linki (URL)</label>
                <input
                  type="text"
                  value={productForm.imageUrl}
                  onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-grow bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-lg text-sm transition shadow"
                >
                  {productForm.id ? 'Yenilə' : 'Məhsulu Yarat'}
                </button>
                {productForm.id && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-4 py-2 rounded-lg text-sm transition"
                  >
                    Ləğv et
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Məhsulların Siyahısı</h2>
              <button onClick={fetchProducts} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition" title="Yenilə">
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>

            {productsLoading ? (
              <div className="flex justify-center items-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <p className="text-slate-500 font-semibold">Məhsul tapılmadı.</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-55 text-slate-600 font-bold uppercase text-xs">
                    <tr>
                      <th className="px-6 py-3">Məhsul</th>
                      <th className="px-6 py-3">Kateqoriya</th>
                      <th className="px-6 py-3">Qiymət</th>
                      <th className="px-6 py-3">Stok</th>
                      <th className="px-6 py-3 text-right">Əməliyyatlar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-semibold text-slate-800">{product.name}</td>
                        <td className="px-6 py-4 text-slate-500">{product.category}</td>
                        <td className="px-6 py-4 font-bold text-slate-800">{product.price.toFixed(2)} ₼</td>
                        <td className="px-6 py-4 text-slate-600">{product.stock}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded transition"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Orders tab */
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Bütün Sifarişlər</h2>
            <button onClick={fetchOrders} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition" title="Yenilə">
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          {ordersLoading ? (
            <div className="flex justify-center items-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
              <Loader2 className="h-8 w-8 text-amber-600 animate-spin" />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
              <p className="text-slate-500 font-semibold">Heç bir sifariş yoxdur.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                    <div>
                      <span className="font-bold text-slate-800 text-base">Sifariş #{order.id}</span>
                      <p className="text-slate-500 text-xs mt-0.5">Tarix: {new Date(order.createdAt).toLocaleString('az-AZ')}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-slate-800">{order.totalAmount.toFixed(2)} ₼</span>
                      <p className="text-xs text-emerald-600 font-semibold uppercase mt-0.5">{order.status}</p>
                    </div>
                  </div>

                  <div className="text-sm">
                    <p className="font-semibold text-slate-700">Müştəri Məlumatı:</p>
                    <p className="text-slate-600">{order.user.name} ({order.user.email})</p>
                  </div>

                  <div className="space-y-2 bg-slate-50 p-4 rounded-lg">
                    <p className="font-semibold text-slate-700 text-xs uppercase tracking-wider">Məhsullar:</p>
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm text-slate-600">
                        <span>{item.product.name} (x{item.quantity})</span>
                        <span>{(item.price * item.quantity).toFixed(2)} ₼</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
