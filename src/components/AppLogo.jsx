import React from 'react';

export default function AppLogo({ onClick }) {
  return (
    <div 
      onClick={onClick}
      className="flex items-center space-x-3 cursor-pointer group select-none"
    >
      {/* Clean, Larger Logo Image without any Background Box */}
      <img
        src="rotatelogo.svg"
        alt="QBank Logo"
        className="w-12 h-12 sm:w-14 sm:h-14 object-contain transition-transform group-hover:scale-105"
      />

      {/* App Title */}
      <span className="font-black text-2xl sm:text-3xl tracking-tight text-slate-900 font-kalpurush">
        প্রশ্ন <span className="text-emerald-600">ব্যাংক</span>
      </span>
    </div>
  );
}