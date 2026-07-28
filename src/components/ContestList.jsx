import React, { useState, useMemo } from "react";
import Header from "./Header";
import CalendarView from "./CalendarView";
import ContestCard from "./ContestCard";
import SkeletonList from "./SkeletonList";
import StatusBar from "./StatusBar";
import Footer from "./Footer";
import { useContests } from "../hooks/useContests";
import { PLATFORMS } from "../utils/platformMeta";

const SORT_OPTIONS = ["Start Time", "Duration"];

export default function ContestList() {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Start Time");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list");

  const showPast = activeTab === "past";

  const {
    contests,
    initialLoading,
    refreshing,
    slowLoad,
    failedPlatforms,
    fatalError,
    lastUpdated,
    refresh,
  } = useContests(showPast);

  const processedContests = useMemo(() => {
    let data =
      platformFilter === "All"
        ? contests
        : contests.filter((c) => c.platform === platformFilter);

    const trimmedQuery = searchQuery.trim().toLowerCase();
    if (trimmedQuery) {
      const words = trimmedQuery.split(" ");
      data = data.filter((contest) => {
        const searchable = `${contest.name} ${contest.platform}`.toLowerCase();
        return words.every((word) => searchable.includes(word));
      });
    }

    data = [...data].sort((a, b) => {
      if (showPast) return new Date(b.startTime) - new Date(a.startTime);
      if (sortBy === "Start Time") return new Date(a.startTime) - new Date(b.startTime);
      if (sortBy === "Duration") return a.duration - b.duration;
      return 0;
    });

    return data;
  }, [contests, platformFilter, sortBy, searchQuery, showPast]);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="max-w-4xl w-full mx-auto px-4 py-6 flex-1">
        {/* Toolbar: view toggle + filters in one cohesive strip */}
        <div className="flex flex-wrap items-center gap-3 pb-4 mb-4 border-b border-neutral-200">
          <div className="flex items-center rounded-md border border-neutral-200 p-0.5 text-sm">
            {["list", "calendar"].map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-2.5 py-1 rounded-[5px] capitalize transition-colors ${
                  viewMode === mode
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Search contests…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border border-neutral-200 rounded-md px-3 py-1.5 text-sm w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-400"
          />

          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="border border-neutral-200 rounded-md px-2.5 py-1.5 text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {!showPast && (
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-neutral-200 rounded-md px-2.5 py-1.5 text-sm text-neutral-700 focus:outline-none focus:ring-2 focus:ring-neutral-900/10"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>Sort by {option}</option>
              ))}
            </select>
          )}
        </div>

        <StatusBar
          lastUpdated={lastUpdated}
          refreshing={refreshing}
          slowLoad={slowLoad}
          failedPlatforms={failedPlatforms}
          onRefresh={refresh}
        />

        {initialLoading ? (
          <SkeletonList />
        ) : fatalError ? (
          <div className="text-center py-10">
            <p className="text-sm text-neutral-600">{fatalError}</p>
            <button
              onClick={refresh}
              className="mt-3 text-sm font-medium text-neutral-900 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        ) : processedContests.length === 0 ? (
          <p className="text-sm text-neutral-500 py-10 text-center">
            No contests match your filters.
          </p>
        ) : viewMode === "list" ? (
          <ul className="space-y-2">
            {processedContests.map((contest) => (
              <ContestCard
                key={contest.id}
                contest={contest}
                showDate
                isPast={showPast}
              />
            ))}
          </ul>
        ) : (
          <CalendarView contests={processedContests} isPast={showPast} />
        )}
      </div>

      <Footer />
    </div>
  );
}
