import React from 'react';
import AppLogo from './AppLogo';

export default function LandingPage({ user, onOpenAuth, onLogout, onNavigate }) {
  const isTeacher = user?.role === 'teacher';

  return (
    <div className="w-full min-h-screen bg-white text-slate-800 font-kalpurush selection:bg-[#39e75f]/30 flex flex-col justify-between">
      {/* Top Accent Line */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#39e75f] via-emerald-400 to-[#39e75f]"></div>

      {/* Navbar Header */}
      <nav className="w-full bg-white/95 text-slate-900 border-b border-slate-100 sticky top-0 z-50 backdrop-blur-md px-6 sm:px-12 py-3">
        <div className="w-full flex items-center justify-between">
          
          {/* Top Left Logo */}
          <AppLogo onClick={() => onNavigate && onNavigate('home')} />

          {/* Action Buttons */}
          <div className="flex items-center space-x-3 sm:space-x-5">
            {user ? (
              /* AUTHORIZED STATE: Only visible when Logged In */
              <>
                {/* Dynamically Rendered Button: Replaces Practice with Question Creation if Teacher */}
                {isTeacher ? (
                  <button
                    onClick={() => onNavigate && onNavigate('teacher_practice')}
                    className="px-4 py-2 bg-[#39e75f] text-slate-950 font-black text-sm rounded-xl hover:bg-[#2cd04e] transition cursor-pointer shadow-sm flex items-center space-x-1.5"
                  >
                    <span>📝 প্রশ্ন ও এক্সাম তৈরি করুন</span>
                  </button>
                ) : (
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => onNavigate && onNavigate('practice')}
                      className="px-4 py-2 text-sm font-bold text-slate-800 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition cursor-pointer flex items-center space-x-1.5"
                    >
                      <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                      <span>প্র্যাকটিস</span>
                    </button>

                    <button
                      onClick={() => onNavigate && onNavigate('teacher')}
                      className="px-4 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-bold text-sm rounded-xl transition cursor-pointer"
                    >
                      <span>👨‍🏫 Continue as Teacher</span>
                    </button>
                  </div>
                )}

                {/* Profile Dropdown Container */}
                <div className="relative group py-1">
                  <button
                    onClick={() => onNavigate && onNavigate('profile')}
                    className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#39e75f] to-emerald-600 text-slate-950 font-black text-sm flex items-center justify-center shadow-md hover:ring-4 hover:ring-emerald-200 transition cursor-pointer overflow-hidden"
                    title={user?.email}
                  >
                    {user?.picture ? (
                      <img src={user.picture} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      (user?.name || user?.email || 'U').charAt(0).toUpperCase()
                    )}
                  </button>

                  {/* Dropdown Menu - Displays Original User Email */}
                  <div className="absolute right-0 top-full pt-1 w-56 hidden group-hover:block transition z-50">
                    <div className="bg-white border border-slate-100 rounded-2xl shadow-xl py-2 overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                        <p className="text-xs font-extrabold text-slate-800 truncate">{user?.name || 'ইউজার'}</p>
                        <p className="text-[11px] font-medium text-emerald-700 truncate mt-0.5">{user?.email}</p>
                      </div>
                      
                      <button
                        onClick={() => onNavigate && onNavigate('profile')}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                      >
                        প্রোফাইল ও সেটিংস
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onLogout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer flex items-center space-x-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span>লগআউট</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* UNAUTHORIZED STATE: Public Landing Buttons */
              <>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-2 text-sm font-bold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                >
                  লগইন
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-6 py-2.5 text-sm font-black bg-[#39e75f] hover:bg-[#2cd04e] text-slate-950 rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer transform hover:-translate-y-0.5"
                >
                  একাউন্ট তৈরি করুন
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Hero Section */}
      <section className="w-full bg-gradient-to-b from-[#39e75f]/15 via-[#39e75f]/5 to-transparent border-b border-emerald-100/60 py-10 sm:py-14 px-6 sm:px-12 relative overflow-hidden flex-1 flex flex-col justify-center items-center">
        <div className="w-full text-center space-y-4 sm:space-y-5">
          <span className="inline-flex items-center gap-2 px-4 py-1 bg-white text-emerald-900 text-xs font-extrabold tracking-wider rounded-full border border-[#39e75f]/60 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#39e75f] animate-pulse"></span>
            SSC & HSC পরীক্ষার্থীদের জন্য বিশেষায়িত
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 leading-tight">
            স্মার্ট প্রশ্ন ব্যাংক ও <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 bg-clip-text text-transparent">
              নিখুঁত এক্সাম জেনারেটর
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed font-medium">
            সেরা বোর্ড ও নামিদামি স্কুলের প্রশ্ন অধ্যায়ভিত্তিক ফিল্টার করুন, রিয়েল-টাইম প্র্যাকটিস করুন এবং নিজের কাস্টম পরীক্ষার প্রশ্নপত্র তৈরি করুন।
          </p>
          
          {!isTeacher && (
            <p className="text-center text-red-600 font-bold text-xs sm:text-sm">
              প্রশ্ন তৈরি করতে এবং পরীক্ষা নিতে "Continue as Teacher" বাটনে চাপ দিন।
            </p>
          )}

          {/* Dynamic Action Button in Hero Section */}
          <div className="flex items-center justify-center pt-2">
            {isTeacher ? (
              <button
                onClick={() => onNavigate && onNavigate('teacher_practice')}
                className="px-6 py-3 bg-[#39e75f] text-slate-950 font-black text-base rounded-xl hover:bg-[#2cd04e] transition cursor-pointer shadow-md flex items-center space-x-2"
              >
                <span>📝 প্রশ্ন ও এক্সাম তৈরি করুন</span>
              </button>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => onNavigate && onNavigate('practice')}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  📖 প্র্যাকটিস
                </button>

                <button
                  onClick={() => onNavigate && onNavigate('teacher')}
                  className="px-5 py-2.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-bold text-sm rounded-xl transition cursor-pointer border border-emerald-200"
                >
                  👨‍🏫 Continue as Teacher
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-white border-t border-slate-100 py-3 text-center">
        <p className="text-xs text-slate-500 font-semibold">
          Designed by <span className="text-emerald-600 font-bold">Srabon Das</span>
        </p>
      </footer>
    </div>
  );
}