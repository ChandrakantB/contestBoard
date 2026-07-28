import axios from "axios";

const BASE_URL = "https://contest-backend-f0xl.onrender.com/api";

// The backend runs on Render's free tier, which spins the service down
// after ~15 minutes of no traffic. The first request after that can take
// 20-50s to "wake it up". We can't fix that from the frontend, but we can
// stop it from feeling broken: a generous timeout so the request doesn't
// die early, a cache so it's rare, and honest messaging in the UI
// (see useContests.js) instead of a spinner that looks frozen.
const client = axios.create({ timeout: 30000 });

const CACHE_PREFIX = "contestboard_cache_";
const CACHE_TTL = {
  upcoming: 3 * 60 * 1000, // upcoming contests change rarely; 3 min is plenty fresh
  past: 30 * 60 * 1000, // history never changes
};

function cacheKey(showPast) {
  return `${CACHE_PREFIX}${showPast ? "past" : "upcoming"}`;
}

export function readCache(showPast) {
  try {
    const raw = localStorage.getItem(cacheKey(showPast));
    if (!raw) return null;
    const { timestamp, data } = JSON.parse(raw);
    const ttl = showPast ? CACHE_TTL.past : CACHE_TTL.upcoming;
    return {
      data,
      timestamp,
      isFresh: Date.now() - timestamp < ttl,
    };
  } catch {
    return null;
  }
}

function writeCache(showPast, data) {
  try {
    localStorage.setItem(
      cacheKey(showPast),
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // localStorage can throw in private-browsing / storage-full cases —
    // caching is an optimization, not a requirement, so fail silently.
  }
}

function normalizeCodeforces(raw) {
  return raw.map((c) => ({
    id: c.id,
    name: c.name,
    startTime: c.startTime,
    endTime: c.endTime,
    duration: c.duration,
    platform: "Codeforces",
    link: c.link,
  }));
}

function normalizeCodeChef(raw) {
  return raw.map((c) => ({
    id: `codechef_${c.contestId || c.contest_code}`,
    name: c.name || c.contest_name,
    startTime: c.startTime || c.contest_start_date_iso,
    endTime: c.endTime || c.contest_end_date_iso,
    duration: c.duration || c.contest_duration * 60,
    platform: "CodeChef",
    link: c.link || `https://www.codechef.com/${c.contest_code}`,
  }));
}

function normalizeLeetCode(raw) {
  return raw.map((c) => ({
    id: c.id,
    name: c.name,
    startTime: c.startTime,
    endTime: c.endTime,
    duration: c.duration,
    platform: "LeetCode",
    link: c.link,
  }));
}

const PLATFORM_FETCHERS = [
  {
    platform: "Codeforces",
    normalize: normalizeCodeforces,
    path: (showPast) => (showPast ? "/codeforces/all" : "/codeforces/upcoming"),
  },
  {
    platform: "CodeChef",
    normalize: normalizeCodeChef,
    path: (showPast) => (showPast ? "/codechef/all" : "/codechef/upcoming"),
  },
  {
    platform: "LeetCode",
    normalize: normalizeLeetCode,
    path: (showPast) => (showPast ? "/leetcode/all" : "/leetcode/upcoming"),
  },
];

/**
 * Fetches all three platforms in parallel. Uses allSettled rather than
 * Promise.all so that one slow or down platform degrades gracefully
 * instead of taking the whole board down with it.
 *
 * Returns { contests, failedPlatforms }.
 */
export async function fetchAllContests(showPast) {
  const results = await Promise.allSettled(
    PLATFORM_FETCHERS.map(async ({ normalize, path }) => {
      const res = await client.get(`${BASE_URL}${path(showPast)}`);
      return normalize(res.data);
    })
  );

  const contests = [];
  const failedPlatforms = [];

  results.forEach((result, i) => {
    const { platform } = PLATFORM_FETCHERS[i];
    if (result.status === "fulfilled") {
      contests.push(...result.value);
    } else {
      failedPlatforms.push(platform);
    }
  });

  if (showPast) {
    const now = Date.now();
    const finished = contests.filter(
      (c) => new Date(c.endTime || c.startTime).getTime() < now
    );
    if (contests.length && failedPlatforms.length === 0) {
      writeCache(showPast, finished);
    }
    return { contests: finished, failedPlatforms };
  }

  // Only cache a clean, complete fetch — partial results shouldn't
  // overwrite a good cache with something missing a platform.
  if (failedPlatforms.length === 0) {
    writeCache(showPast, contests);
  }

  return { contests, failedPlatforms };
}
