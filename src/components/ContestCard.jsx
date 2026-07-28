import React, { useState } from "react";
import Countdown from "./Countdown";
import { getPlatformMeta, getPlatformIconUrl } from "../utils/platformMeta";

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function PlatformIcon({ platform }) {
  const [errored, setErrored] = useState(false);
  const iconUrl = getPlatformIconUrl(platform);
  const meta = getPlatformMeta(platform);

  if (!iconUrl || errored) {
    return (
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full ${meta.dot}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={iconUrl}
      alt=""
      width={14}
      height={14}
      className="h-3.5 w-3.5 rounded-[3px]"
      onError={() => setErrored(true)}
    />
  );
}

export default function ContestCard({ contest, showDate = false, isPast = false }) {
  const meta = getPlatformMeta(contest.platform);

  return (
    <li className={`border-l-2 ${meta.border} ${meta.chipBg} rounded-r-md`}>
      <a
        href={contest.link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-start justify-between gap-4 px-3.5 py-3 hover:bg-black/[0.02] transition-colors rounded-r-md"
      >
        <div className="min-w-0">
          <div className="text-sm font-medium text-neutral-900 truncate">
            {contest.name}
          </div>

          <div className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
            <PlatformIcon platform={contest.platform} />
            <span className={`font-medium ${meta.text}`}>{contest.platform}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{formatDuration(contest.duration)}</span>
          </div>

          {showDate && (
            <div className="mt-1 text-xs text-neutral-400 font-mono">
              {new Date(contest.startTime).toLocaleDateString("en-GB", {
                weekday: "short",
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
          )}
        </div>

        <div className="shrink-0 pt-0.5">
          {isPast ? (
            <span className="text-xs text-neutral-400">Ended</span>
          ) : (
            <Countdown startTime={contest.startTime} endTime={contest.endTime} />
          )}
        </div>
      </a>
    </li>
  );
}
