import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, Loader2 } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: (token: string, user: any) => void;
  setActivePage: (page: string) => void;
}

export default function Auth({ onAuthSuccess, setActivePage }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || (!isLogin && !name)) {
      setError('Zəhmət olmasa bütün xanaları doldurun');
      return;
    }

    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin ? { email, password } : { email, password, name };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Giriş/Qeydiyyat zamanı xəta yarandı');
      }

      onAuthSuccess(data.token, data.user);
      setActivePage('catalog');
    } catch (err: any) {
      setError(err.message || 'Bağlantı xətası');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 p-8 bg-white border border-slate-200 shadow-sm rounded-2xl">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-slate-800">
          {isLogin ? 'Xoş Gəlmisiniz' : 'Hesab Yaradın'}
        </h2>
        <p className="text-slate-500 text-sm mt-2">
          {isLogin ? 'Davam etmək üçün hesabınıza daxil olun' : 'Məlumatları dolduraraq qeydiyyatdan keçin'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-xs font-semibold">
            {error}
          </div>
        )}

        {!isLogin && (
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Ad Soyad</label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Məs. Əli Məmmədov"
                className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
              />
              <UserIcon className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">E-poçt Ünvanı</label>
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nümunə@mail.com"
              className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
            />
            <Mail className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Şifrə</label>
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
            />
            <Lock className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-sm hover:shadow"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <span>{isLogin ? 'Daxil Ol' : 'Qeydiyyatı Tamamla'}</span>
          )}
        </button>
      </form>

      <div className="text-center mt-6 pt-6 border-t border-slate-100">
        <button
          onClick={() => {
            setIsLogin(!isLogin);
            setError('');
          }}
          className="text-sky-600 hover:text-sky-700 text-sm font-semibold transition"
        >
          {isLogin ? 'Hesabınız yoxdur? Qeydiyyatdan keçin' : 'Artıq hesabınız var? Daxil olun'}
        </button>
      </div>
    </div>
  );
}
