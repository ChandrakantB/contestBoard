import React, { useEffect, useState } from "react";
import axios from "axios";

const PLATFORMS = ["All", "Codeforces", "CodeChef", "LeetCode"];
const SORT_OPTIONS = ["Start Time", "Duration"];

export default function ContestList() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPast, setShowPast] = useState(false);
  const [platformFilter, setPlatformFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Start Time");

  // Helper: Countdown for upcoming contests
  const getCountdown = (date) => {
    const diff = new Date(date).getTime() - Date.now();
    if (diff <= 0) return "Started";

    const hrs = Math.floor(diff / 1000 / 3600);
    const mins = Math.floor((diff % (3600 * 1000)) / 60000);

    return `${hrs}h ${mins}m remaining`;
  };

  // TODAY / TOMORROW BADGE
  const getDayBadge = (date) => {
    const d = new Date(date);
    const today = new Date();
    const tmr = new Date();
    tmr.setDate(today.getDate() + 1);

    const isToday =
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();

    const isTomorrow =
      d.getDate() === tmr.getDate() &&
      d.getMonth() === tmr.getMonth() &&
      d.getFullYear() === tmr.getFullYear();

    if (isToday)
      return (
        <span className="ml-2 px-2 py-1 text-xs font-bold bg-green-100 text-green-700 rounded">
          Today
        </span>
      );

    if (isTomorrow)
      return (
        <span className="ml-2 px-2 py-1 text-xs font-bold bg-blue-100 text-blue-700 rounded">
          Tomorrow
        </span>
      );

    return null;
  };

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
      phase: contest.status || "UNKNOWN",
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
      } catch (err) {
        setError("Failed to fetch contests");
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, [showPast]);

  // Filter by platform
  const filteredByPlatform =
    platformFilter === "All"
      ? contests
      : contests.filter((c) => c.platform === platformFilter);

  // Sorting logic
  const sortedContests = [...filteredByPlatform].sort((a, b) => {
    // past → recent first
    if (showPast) {
      return new Date(b.startTime) - new Date(a.startTime);
    }

    // upcoming
    if (sortBy === "Start Time")
      return new Date(a.startTime) - new Date(b.startTime);
    if (sortBy === "Duration") return a.duration - b.duration;

    return 0;
  });

  // Group past contests by year
  const groupedByYear = {};
  if (showPast) {
    sortedContests.forEach((contest) => {
      const year = new Date(contest.startTime).getFullYear();
      if (!groupedByYear[year]) groupedByYear[year] = [];
      groupedByYear[year].push(contest);
    });
  }

  const getPlatformColor = (platform) => {
    switch (platform) {
      case "Codeforces":
        return "text-red-600 bg-red-50";
      case "CodeChef":
        return "text-amber-700 bg-amber-50";
      case "LeetCode":
        return "text-orange-600 bg-orange-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
        <div className="max-w-5xl mx-auto text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent inline-block"></div>
          <p className="mt-4 text-lg text-gray-600 font-medium">
            Loading contests...
          </p>
        </div>
      </div>
    );
  }

  // ERROR
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
        <div className="max-w-5xl mx-auto text-center py-20">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <p className="text-xl text-red-600 font-semibold">{error}</p>
          <p className="mt-2 text-gray-600">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8 px-4 sm:py-12">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-3">
            Competitive Programming Contests
          </h1>
          <p className="text-lg text-gray-600">
            Track contests from Codeforces, CodeChef, and LeetCode
          </p>
        </header>

        {/* TOGGLE + FILTERS */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            {/* Upcoming / Past */}
            <div className="flex justify-center sm:justify-start">
              <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1">
                <button
                  onClick={() => setShowPast(false)}
                  className={`px-6 py-2.5 rounded-md font-medium transition-all duration-200 ${
                    !showPast
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-white"
                  }`}
                >
                  Upcoming
                </button>
                <button
                  onClick={() => setShowPast(true)}
                  className={`px-6 py-2.5 rounded-md font-medium transition-all duration-200 ${
                    showPast
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-white"
                  }`}
                >
                  Past
                </button>
              </div>
            </div>

            {/* FILTERS */}
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-gray-700 font-medium"
              >
                {PLATFORMS.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform === "All" ? "All Platforms" : platform}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2.5 border border-gray-300 rounded-lg shadow-sm bg-white text-gray-700 font-medium"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    Sort by {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* RESULTS */}
        {!showPast ? (
          /* UPCOMING (normal list) */
          sortedContests.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
              <p className="text-xl text-gray-600 font-medium">
                No contests found
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {sortedContests.map((contest) => (
                <li key={contest.id}>
                  <a
                    href={contest.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6"
                  >
                    <div className="flex justify-between">
                      <h2 className="text-xl font-bold text-gray-900">
                        {contest.name}
                        {getDayBadge(contest.startTime)}
                      </h2>

                      <span className="text-sm text-blue-600 font-medium">
                        {getCountdown(contest.startTime)}
                      </span>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${getPlatformColor(
                          contest.platform
                        )}`}
                      >
                        {contest.platform}
                      </span>
                      <span className="px-3 py-1 rounded-full text-sm bg-purple-50 text-purple-700">
                        {Math.floor(contest.duration / 3600)}h{" "}
                        {Math.floor((contest.duration % 3600) / 60)}m
                      </span>
                    </div>

                    <p className="mt-3 text-gray-600 text-sm">
                      {new Date(contest.startTime).toLocaleString()}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          )
        ) : (
          /* PAST — GROUPED BY YEAR */
          Object.keys(groupedByYear)
            .sort((a, b) => b - a)
            .map((year) => (
              <div key={year} className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  {year}
                </h2>

                <ul className="space-y-4">
                  {groupedByYear[year].map((contest) => (
                    <li key={contest.id}>
                      <a
                        href={contest.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 p-6"
                      >
                        <h3 className="text-xl font-bold text-gray-900">
                          {contest.name}
                        </h3>

                        <div className="mt-3 flex gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${getPlatformColor(
                              contest.platform
                            )}`}
                          >
                            {contest.platform}
                          </span>
                          <span className="px-3 py-1 rounded-full text-sm bg-purple-50 text-purple-700">
                            {Math.floor(contest.duration / 3600)}h{" "}
                            {Math.floor((contest.duration % 3600) / 60)}m
                          </span>
                        </div>

                        <p className="mt-3 text-gray-600 text-sm">
                          {new Date(contest.startTime).toLocaleString()}
                        </p>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
