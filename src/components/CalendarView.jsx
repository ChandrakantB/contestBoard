import React from "react";
import ContestCard from "./ContestCard";

export default function CalendarView({ contests, isPast = false }) {
  const grouped = {};

  contests.forEach((contest) => {
    const dateKey = new Date(contest.startTime).toDateString();
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(contest);
  });

  const sortedDates = Object.keys(grouped).sort(
    (a, b) => new Date(a) - new Date(b)
  );

  const today = new Date().toDateString();

  return (
    <div className="space-y-6">
      {sortedDates.map((date) => {
        const isToday = date === today;

        return (
          <div
            key={date}
            className={`border-l-2 pl-4 ${
              isToday ? "border-neutral-900" : "border-neutral-200"
            }`}
          >
            <h3 className="text-sm font-semibold text-neutral-800 mb-2 flex items-center gap-2">
              {new Date(date).toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
              {isToday && (
                <span className="text-[11px] font-medium text-white bg-neutral-900 rounded-full px-2 py-0.5">
                  Today
                </span>
              )}
            </h3>

            <ul className="space-y-2">
              {grouped[date].map((contest) => (
                <ContestCard key={contest.id} contest={contest} isPast={isPast} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
