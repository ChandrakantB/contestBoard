import React, { useState } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-lg sticky top-0 z-50">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        
        {/* Brand */}
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-md cursor-pointer">
          Contest<span className="text-yellow-300">Board</span>
        </h1>

        {/* Desktop Menu */}
        <div className="hidden sm:flex items-center gap-6">
          <NavItem label="Home" />
          <NavItem label="Upcoming" />
          <NavItem label="Past Contests" />
          <NavItem label="Platforms" />
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="sm:hidden text-white focus:outline-none focus:ring-2 focus:ring-yellow-300 rounded-md"
        >
          {menuOpen ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="sm:hidden bg-white shadow-md rounded-b-lg px-4 py-3 space-y-2 animate-fade-in">
          <MobileItem label="Home" />
          <MobileItem label="Upcoming" />
          <MobileItem label="Past Contests" />
          <MobileItem label="Platforms" />
        </div>
      )}
    </header>
  );
}

/* Desktop Menu Item */
function NavItem({ label }) {
  return (
    <button className="text-white font-medium text-lg hover:text-yellow-300 transition-colors duration-200">
      {label}
    </button>
  );
}

/* Mobile Menu Item */
function MobileItem({ label }) {
  return (
    <button className="w-full text-left text-gray-800 font-medium py-2 px-2 rounded hover:bg-gray-100 transition">
      {label}
    </button>
  );
}
