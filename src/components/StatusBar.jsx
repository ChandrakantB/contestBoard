import React from "react";

function timeAgo(timestamp) {
  if (!timestamp) return null;
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export default function StatusBar({
  lastUpdated,
  refreshing,
  slowLoad,
  failedPlatforms,
  onRefresh,
}) {
  const hasFailures = failedPlatforms.length > 0;

  if (!slowLoad && !hasFailures && !lastUpdated) return null;

  return (
    <div className="mb-4 space-y-2">
      {slowLoad && (
        <div className="text-xs text-neutral-500 bg-neutral-50 border border-neutral-200 rounded-md px-3 py-2">
          Still loading — the contest server sleeps when idle and can take
          up to a minute to wake up on the first request. Hang tight.
        </div>
      )}

      {hasFailures && (
        <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
          Couldn't reach {failedPlatforms.join(", ")} right now — showing
          everything else. Try refreshing in a bit.
        </div>
      )}

      {lastUpdated && (
        <div className="flex items-center justify-between text-xs text-neutral-400">
          <span>
            {refreshing ? "Updating…" : `Updated ${timeAgo(lastUpdated)}`}
          </span>
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="font-medium text-neutral-500 hover:text-neutral-900 disabled:opacity-50 transition-colors"
          >
            Refresh
          </button>
        </div>
      )}
    </div>
  );
}
