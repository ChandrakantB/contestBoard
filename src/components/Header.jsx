import React, { useState } from "react";

const NAV_ITEMS = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
];

export default function Header({ activeTab, setActiveTab }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-white/90 backdrop-blur border-b border-neutral-200 sticky top-0 z-50">
      <nav className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <button
          onClick={() => setActiveTab("upcoming")}
          className="flex items-center gap-2 shrink-0"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-neutral-900 text-white text-[11px] font-mono font-semibold">
            {"<>"}
          </span>
          <span className="text-[15px] font-semibold text-neutral-900 tracking-tight">
            ContestBoard
          </span>
        </button>

        <div className="hidden sm:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.value}
              onClick={() => setActiveTab(item.value)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                activeTab === item.value
                  ? "text-neutral-900 bg-neutral-100"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="sm:hidden text-neutral-600 text-lg leading-none px-1"
          aria-label="Toggle menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {menuOpen && (
        <div className="sm:hidden border-t border-neutral-200 bg-white px-4 py-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.value}
              onClick={() => {
                setActiveTab(item.value);
                setMenuOpen(false);
              }}
              className={`block w-full text-left py-2 text-sm font-medium ${
                activeTab === item.value ? "text-neutral-900" : "text-neutral-500"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
