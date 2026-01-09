import { useState } from "react";

export default function MobileMenuButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="md:hidden fixed top-4 left-4 z-50 bg-white p-2.5 rounded-lg shadow-lg text-gray-700 hover:text-[#2a9db5] hover:shadow-xl transition-all"
    >
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>
  );
}