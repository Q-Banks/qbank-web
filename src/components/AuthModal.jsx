import React, { useState, useEffect } from 'react';

const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ username: '', email: '', password: '', otp: '' });

  // 🟢 Google Identity Services Sync
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (isOpen && window.google && clientId) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (response.credential) {
              const googleUser = parseJwt(response.credential);
              if (googleUser && googleUser.email) {
                try {
                  // 💡 ব্যাকএ্যান্ড এপিআই-তে হিট করে আসল ব্যাকএ্যান্ড JWT Token আনা
                  const res = await fetch('http://localhost:3000/api/v1/auth/google-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      email: googleUser.email,
                      name: googleUser.name || googleUser.given_name || 'Google User'
                    }),
                  });

                  const data = await res.json();
                  if (res.ok && data.ok) {
                    // ব্যাকএ্যান্ডের বৈধ টোকেন ও ইউজার সেশন রাখা
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    onSuccess(data.user);
                    onClose();
                  } else {
                    setError(data.error || 'গুগল দিয়ে লগইন ব্যর্থ হয়েছে।');
                  }
                } catch (err) {
                  console.error('Backend Exchange Error:', err);
                  setError('ব্যাকএ্যান্ড সার্ভারের সাথে সংযোগ করা যাচ্ছে না।');
                }
              }
            }
          }
        });
      } catch (err) {
        console.error('Google Auth Init Error:', err);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'register') {
        const res = await fetch('http://localhost:3000/api/v1/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.username || formData.email.split('@')[0],
            email: formData.email,
            password: formData.password,
          }),
        });

        const data = await res.json();
        setLoading(false);

        if (res.ok) {
          setMode('otp');
        } else if (res.status === 429) {
          setError('অনুগ্রহ করে ১ মিনিট অপেক্ষা করে আবার OTP পাঠাতে চেষ্টা করুন।');
        } else {
          setError(data.error || 'রেজিস্ট্রেশনে সমস্যা হয়েছে।');
        }

      } else if (mode === 'otp') {
        const res = await fetch('http://localhost:3000/api/v1/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, code: formData.otp }),
        });

        const data = await res.json();
        setLoading(false);

        if (res.ok) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          onSuccess(data.user);
          onClose();
        } else {
          setError(data.error || 'ভুল বা মেয়াদোত্তীর্ণ OTP কোড।');
        }

      } else {
        const res = await fetch('http://localhost:3000/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, password: formData.password }),
        });

        const data = await res.json();
        setLoading(false);

        if (res.ok) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          onSuccess(data.user);
          onClose();
        } else if (data.needsVerification) {
          setMode('otp');
          setError('আপনার ইমেইল ভেরিফাই করা হয়নি। ইমেইলে পাঠানো OTP টি দিন।');
        } else {
          setError(data.error || 'ইমেইল বা পাসওয়ার্ড ভুল।');
        }
      }
    } catch (err) {
      setLoading(false);
      setError('সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না।');
    }
  };

  const handleGoogleClick = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError('.env ফাইলে VITE_GOOGLE_CLIENT_ID পাওয়া যায়নি।');
      return;
    }
    if (window.google) {
      window.google.accounts.id.prompt();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 font-kalpurush">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="bg-emerald-50 px-6 py-4 border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-lg text-slate-900">
              প্রশ্ন <span className="text-emerald-600">ব্যাংক</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black text-slate-900">
              {mode === 'login' && 'অ্যাকাউন্টে লগইন করুন'}
              {mode === 'register' && 'নতুন অ্যাকাউন্ট তৈরি করুন'}
              {mode === 'otp' && 'ইমেইল ভেরিফিকেশন (OTP)'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'otp'
                ? `${formData.email} ঠিকানায় পাঠানো ৬ ডিজিটের কোডটি দিন`
                : 'আপনার পড়াশোনা এবং এক্সাম প্র্যাকটিস শুরু করতে যুক্ত হন'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">ইউজারনেম</label>
                <input
                  type="text"
                  name="username"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="srabon_das"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#39e75f]"
                />
              </div>
            )}

            {mode !== 'otp' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">ইমেইল ঠিকানা</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@mail.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#39e75f]"
                />
              </div>
            )}

            {mode !== 'otp' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">পাসওয়ার্ড</label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#39e75f]"
                />
              </div>
            )}

            {mode === 'otp' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1 text-center">ভেরিফিকেশন কোড (OTP)</label>
                <input
                  type="text"
                  name="otp"
                  maxLength={6}
                  required
                  value={formData.otp}
                  onChange={handleChange}
                  placeholder="123456"
                  className="w-full text-center tracking-[0.5em] text-2xl font-bold px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#39e75f]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#39e75f] hover:bg-[#2cd04e] text-slate-950 font-black rounded-xl shadow-md transition cursor-pointer flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>
                  {mode === 'login' && 'লগইন করুন'}
                  {mode === 'register' && 'OTP কোড পাঠান'}
                  {mode === 'otp' && 'অ্যাকাউন্ট ভেরিফাই করুন'}
                </span>
              )}
            </button>
          </form>

          {mode !== 'otp' && (
            <>
              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <span className="relative bg-white px-3 text-xs font-semibold text-slate-400 uppercase">অথবা</span>
              </div>

              <button
                type="button"
                onClick={handleGoogleClick}
                className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 flex items-center justify-center space-x-3 transition cursor-pointer text-sm"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 6.01-1.08 8.01-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.13 1.16-3.17 0-5.86-2.14-6.82-5.02H1.19v3.15C3.25 21.36 7.37 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.18 14.18c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.47H1.19C.43 7.98 0 9.7 0 12s.43 4.02 1.19 5.53l3.99-3.35z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.99 1.19 15.22 0 12 0 7.37 0 3.25 2.64 1.19 6.47l3.99 3.15c.96-2.88 3.65-5.02 6.82-5.02z"/>
                </svg>
                <span>Google দিয়ে চালিয়ে যান</span>
              </button>
            </>
          )}

          <div className="mt-6 text-center text-sm font-medium text-slate-600">
            {mode === 'login' ? (
              <p>অ্যাকাউন্ট নেই? <button type="button" onClick={() => setMode('register')} className="text-emerald-600 font-bold hover:underline cursor-pointer">নতুন অ্যাকাউন্ট তৈরি করুন</button></p>
            ) : (
              <p>ইতিমধ্যেই অ্যাকাউন্ট আছে? <button type="button" onClick={() => setMode('login')} className="text-emerald-600 font-bold hover:underline cursor-pointer">লগইন করুন</button></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}