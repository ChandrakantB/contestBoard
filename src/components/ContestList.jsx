import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import Header from "./Header";
import Countdown from "./Countdown";
import CalendarView from "./CalendarView";

const PLATFORMS = ["All", "Codeforces", "CodeChef", "LeetCode"];
const SORT_OPTIONS = ["Start Time", "Duration"];

/* Minimal platform styling */
function getPlatformStyles(platform) {
  switch (platform) {
    case "Codeforces":
      return {
        border: "border-rose-500",
        bg: "bg-rose-50/60",
        text: "text-rose-600",
      };
    case "CodeChef":
      return {
        border: "border-amber-700",
        bg: "bg-amber-50/60",
        text: "text-amber-700",
      };
    case "LeetCode":
      return {
        border: "border-orange-500",
        bg: "bg-orange-50/60",
        text: "text-orange-600",
      };
    default:
      return {
        border: "border-gray-300",
        bg: "bg-white",
        text: "text-gray-600",
      };
  }
}

export default function ContestList() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeTab, setActiveTab] = useState("upcoming");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Start Time");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list");

  const showPast = activeTab === "past";

  /* ---------------- FETCHING ---------------- */

  async function fetchCodeforces() {
    const url = showPast
      ? "https://contest-backend-f0xl.onrender.com/api/codeforces/all"
      : "https://contest-backend-f0xl.onrender.com/api/codeforces/upcoming";
    return (await axios.get(url)).data;
  }

  async function fetchCodeChef() {
    const url = showPast
      ? "https://contest-backend-f0xl.onrender.com/api/codechef/all"
      : "https://contest-backend-f0xl.onrender.com/api/codechef/upcoming";

    const res = await axios.get(url);
    return res.data.map((contest) => ({
      id: `codechef_${contest.contestId || contest.contest_code}`,
      name: contest.name || contest.contest_name,
      startTime: contest.startTime || contest.contest_start_date_iso,
      endTime: contest.endTime || contest.contest_end_date_iso,
      duration: contest.duration || contest.contest_duration * 60,
      platform: "CodeChef",
      link: contest.link || `https://www.codechef.com/${contest.contest_code}`,
    }));
  }

  async function fetchLeetCode() {
    const url = showPast
      ? "https://contest-backend-f0xl.onrender.com/api/leetcode/all"
      : "https://contest-backend-f0xl.onrender.com/api/leetcode/upcoming";
    return (await axios.get(url)).data;
  }

  useEffect(() => {
    async function fetchAll() {
      try {
        setLoading(true);

        const [cf, cc, lc] = await Promise.all([
          fetchCodeforces(),
          fetchCodeChef(),
          fetchLeetCode(),
        ]);

        let combined = [...cf, ...cc, ...lc];

        if (showPast) {
          combined = combined.filter((contest) => {
            const endTime = new Date(
              contest.endTime || contest.startTime
            ).getTime();
            return endTime < Date.now();
          });
        }

        setContests(combined);
        setError(null);
      } catch {
        setError("Failed to fetch contests");
      } finally {
        setLoading(false);
      }
    }

    fetchAll();
  }, [showPast]);

  /* ---------------- PROCESSING ---------------- */

  const processedContests = useMemo(() => {
    let data =
      platformFilter === "All"
        ? contests
        : contests.filter((c) => c.platform === platformFilter);

    const trimmedQuery = searchQuery.trim().toLowerCase();

    if (trimmedQuery) {
      const words = trimmedQuery.split(" ");

      data = data.filter((contest) => {
        const searchable =
          `${contest.name} ${contest.platform}`.toLowerCase();

        return words.every((word) =>
          searchable.includes(word)
        );
      });
    }

    data = [...data].sort((a, b) => {
      if (showPast)
        return new Date(b.startTime) - new Date(a.startTime);

      if (sortBy === "Start Time")
        return new Date(a.startTime) - new Date(b.startTime);

      if (sortBy === "Duration")
        return a.duration - b.duration;

      return 0;
    });

    return data;
  }, [contests, platformFilter, sortBy, searchQuery, showPast]);

  /* ---------------- LOADING ---------------- */

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-gray-600">
          Loading contests...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center text-red-600">
          {error}
        </div>
      </div>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-white">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* View Toggle */}
        <div className="flex gap-4 text-sm mb-4 border-b pb-3">
          <button
            onClick={() => setViewMode("list")}
            className={`${
              viewMode === "list"
                ? "font-semibold text-indigo-600"
                : "text-gray-500"
            }`}
          >
            List
          </button>

          <button
            onClick={() => setViewMode("calendar")}
            className={`${
              viewMode === "calendar"
                ? "font-semibold text-indigo-600"
                : "text-gray-500"
            }`}
          >
            Calendar
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          <input
            type="text"
            placeholder="Search contests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border px-3 py-2 text-sm w-60"
          />

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="border px-3 py-2 text-sm"
          >
            {PLATFORMS.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border px-3 py-2 text-sm"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                Sort by {option}
              </option>
            ))}
          </select>
        </div>

        {/* Shared Render */}
        {processedContests.length === 0 ? (
          <p className="text-gray-500 text-sm">No contests found.</p>
        ) : viewMode === "list" ? (
          <ul className="divide-y">
            {processedContests.map((contest) => {
              const styles = getPlatformStyles(contest.platform);

              return (
                <li
                  key={contest.id}
                  className={`py-4 pl-3 border-l-4 ${styles.border} ${styles.bg}`}
                >
                  <a
                    href={contest.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <div className="flex justify-between">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {contest.name}
                        </div>

                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(contest.startTime).toLocaleDateString("en-GB", {
                            weekday: "long",
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          ·{" "}
                          {new Date(contest.startTime).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>

                      {!showPast && (
                        <Countdown date={contest.startTime} />
                      )}
                    </div>

                    <div className="text-xs mt-2">
                      <span className={`font-medium ${styles.text}`}>
                        {contest.platform}
                      </span>
                      <span className="text-gray-500">
                        {" "}• {Math.floor(contest.duration / 3600)}h
                      </span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <CalendarView contests={processedContests} />
        )}
      </div>
    </div>
  );
}
