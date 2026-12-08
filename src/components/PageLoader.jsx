import React from 'react';

export default function PageLoader() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/95 backdrop-blur-md">
      <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44">
        {/* Rotating outer green circular arrow logo */}
        <img
          src="rotatelogo.svg"
          alt="Loading..."
          className="w-full h-full"
          style={{ animationDuration: '3s' }}
        />
      </div>
      <p className="mt-6 text-emerald-700 font-extrabold text-lg sm:text-xl tracking-wide animate-pulse">
        লোড হচ্ছে...
      </p>
    </div>
  );
}