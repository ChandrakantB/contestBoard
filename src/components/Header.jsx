import React, { useState } from "react";

export default function Header({ activeTab, setActiveTab }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { label: "Home", value: "home" },
    { label: "Upcoming", value: "upcoming" },
    { label: "Past", value: "past" },
  ];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <nav className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        
        <h1
          onClick={() => setActiveTab("home")}
          className="text-2xl font-semibold text-gray-900 cursor-pointer"
        >
          ContestBoard
        </h1>

        {/* Desktop */}
        <div className="hidden sm:flex gap-6">
          {navItems.map((item) => (
            <button
              key={item.value}
              onClick={() => setActiveTab(item.value)}
              className={`text-sm font-medium transition ${
                activeTab === item.value
                  ? "text-black border-b-2 border-black pb-1"
                  : "text-gray-500 hover:text-black"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Mobile */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="sm:hidden text-gray-800"
        >
          ☰
        </button>
      </nav>

      {menuOpen && (
        <div className="sm:hidden border-t border-gray-200 bg-white px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.value}
              onClick={() => {
                setActiveTab(item.value);
                setMenuOpen(false);
              }}
              className="block w-full text-left text-gray-700"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
