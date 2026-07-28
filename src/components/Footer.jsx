import React from "react";

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 mt-12">
      <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-400">
        <span>ContestBoard — Codeforces, CodeChef &amp; LeetCode in one place</span>
        <a
          href="https://arsenic-cp-analyzer.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
        >
          Analyze your coding profile →
        </a>
      </div>
    </footer>
  );
}
