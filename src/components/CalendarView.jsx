import React from "react";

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

export default function CalendarView({ contests }) {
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
    <div className="space-y-8">
      {sortedDates.map((date) => {
        const isToday = date === today;

        return (
          <div
            key={date}
            className={`border-l-4 pl-4 ${
              isToday ? "border-indigo-600" : "border-gray-300"
            }`}
          >
            {/* Date Header */}
            <h3 className="text-sm font-semibold text-gray-800 mb-4">
              {new Date(date).toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
              {isToday && (
                <span className="ml-2 text-xs text-indigo-600 font-medium">
                  Today
                </span>
              )}
            </h3>

            <ul className="space-y-4">
              {grouped[date].map((contest) => {
                const styles = getPlatformStyles(contest.platform);

                return (
                  <li
                    key={contest.id}
                    className={`pl-3 border-l-4 ${styles.border} ${styles.bg}`}
                  >
                    <a
                      href={contest.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <div className="text-sm font-medium text-gray-900">
                        {contest.name}
                      </div>

                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(contest.startTime).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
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
          </div>
        );
      })}
    </div>
  );
}
