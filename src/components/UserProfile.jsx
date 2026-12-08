import React, { useState } from 'react';
import TeacherDashboard from './TeacherDashboard';
import { pt } from 'zod/v4/locales/index.js';

export default function UserProfile({ user, onBack, onLogout ,onNavigate}) {
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const updatedUser = { ...user, name };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 font-kalpurush p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900">ইউজার প্রোফাইল ও সেটিংস</h1>
            <p className="text-xs text-slate-500 mt-0.5">আপনার ব্যক্তিগত তথ্য ও অ্যাকাউন্ট সেটিংস পরিচালনা করুন</p>
          </div>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
          >
            ← ড্যাশবোর্ডে ফিরে যান
          </button>
        </div>

        {/* Profile Card & Settings Form */}
        <div className="grid md:grid-cols-3 gap-6">
          
          {/* User Info Overview */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col items-center text-center space-y-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#39e75f] to-emerald-600 text-slate-950 font-black text-3xl flex items-center justify-center shadow-md overflow-hidden">
              {user?.picture ? (
                <img src={user.picture} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                (user?.name || user?.email || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">{user?.name || 'ইউজার'}</h2>
              <p className="text-xs text-emerald-700 font-semibold mt-0.5">{user?.email}</p>
              <span className="inline-block mt-3 px-3 py-1 bg-emerald-100 text-emerald-900 text-xs font-bold rounded-full border border-emerald-200">
                {user?.role === 'teacher' ? '👨‍🏫 শিক্ষক (Teacher)' : '🎓 শিক্ষার্থী (Student)'}
              </span>
             
            </div>
            
            <button
              onClick={onLogout}
              className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition cursor-pointer mt-4"
            >
              🚪 অ্যাকাউন্ট লগআউট করুন
            </button>
          </div>

          {/* Settings Form */}
          <div className="md:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">অ্যাকোউন্ট এডিট করুন</h3>

            {savedSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-bold text-center">
                ✅ প্রোফাইল সফলভাবে আপডেট করা হয়েছে!
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">আপনার নাম</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-[#39e75f]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">ইমেইল ঠিকানা (পরিবর্তনযোগ্য নয়)</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 cursor-not-allowed"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#39e75f] hover:bg-[#2cd04e] text-slate-950 font-black text-sm rounded-xl shadow-md transition cursor-pointer"
                >
                  পরিবর্তন সংরক্ষণ করুন
                </button>
              </div>


              <div className="pt-2">
                <button type="submit" className="px-6 py-3 bg-green-300 hover:bg-green-300  text-slate-950 font-black text-sm rounded-xl shadow-md transition cursor-pointer" 
                  onClick={() => onNavigate('teacher_dashboard')}>
                  পরিক্ষা সমূহ দেখুন
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}