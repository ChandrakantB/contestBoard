// Single source of truth for how each platform is displayed.
// Previously this switch statement was duplicated in ContestList.jsx
// and CalendarView.jsx — centralizing it here means a color or icon
// change only happens in one place.

const PLATFORM_META = {
  Codeforces: {
    domain: "codeforces.com",
    border: "border-[#1F8ACB]",
    text: "text-[#1F8ACB]",
    dot: "bg-[#1F8ACB]",
    chipBg: "bg-[#1F8ACB]/[0.06]",
  },
  CodeChef: {
    domain: "codechef.com",
    border: "border-[#6A4028]",
    text: "text-[#6A4028]",
    dot: "bg-[#6A4028]",
    chipBg: "bg-[#6A4028]/[0.06]",
  },
  LeetCode: {
    domain: "leetcode.com",
    border: "border-[#FFA116]",
    text: "text-[#B8770D]",
    dot: "bg-[#FFA116]",
    chipBg: "bg-[#FFA116]/[0.08]",
  },
};

const DEFAULT_META = {
  domain: null,
  border: "border-neutral-300",
  text: "text-neutral-600",
  dot: "bg-neutral-400",
  chipBg: "bg-neutral-50",
};

export function getPlatformMeta(platform) {
  return PLATFORM_META[platform] || DEFAULT_META;
}

// Real favicons pulled live from each platform's own site — this is
// literally "the platform's own image", fetched at render time rather
// than bundled as static copies of brand assets.
export function getPlatformIconUrl(platform) {
  const meta = getPlatformMeta(platform);
  if (!meta.domain) return null;
  return `https://www.google.com/s2/favicons?domain=${meta.domain}&sz=64`;
}

export const PLATFORMS = ["All", "Codeforces", "CodeChef", "LeetCode"];
