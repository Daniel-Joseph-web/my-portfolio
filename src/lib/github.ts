import type { SiteContent } from "@/types/portfolio";

/**
 * Live data layer for the GitHub engineering workspace section.
 *
 * Everything here reads GitHub's public REST API — no tokens, no secrets, no
 * hardcoded statistics. Responses are validated by hand and cached in-process
 * for GITHUB_CACHE_TTL_MS so the API is hit at most a couple of times per hour
 * per server instance regardless of traffic (the page renders dynamically).
 * If a refresh fails, the last successful snapshot is served for up to
 * GITHUB_STALE_MAX_MS before the section degrades to its error state.
 */

const GITHUB_API = "https://api.github.com";
const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000;
const GITHUB_STALE_MAX_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;
const EVENT_WINDOW_DAYS = 90;
const ACTIVITY_WEEKS = 12;
const REPO_LIMIT = 6;
const EVENT_PAGE_SIZE = 100;

/** Verified owner profiles (task brief). Used only when the CMS social links are unset or placeholders. */
const GITHUB_USERNAME_FALLBACK = "Daniel-Joseph-web";
const LINKEDIN_URL_FALLBACK = "https://www.linkedin.com/in/joseph-daniel-104b14296";

export type GitHubIdentity = {
  username: string;
  profileUrl: string;
  repositoriesUrl: string;
  linkedInUrl: string;
};

export type GitHubProfileStats = {
  username: string;
  publicRepos: number;
  followers: number;
  following: number;
};

export type GitHubRepo = {
  name: string;
  url: string;
  description: string;
  language: string;
  stars: number;
  homepage: string;
  updatedAt: string;
  isFork: boolean;
};

export type GitHubActivityEvent = {
  id: string;
  verb: string;
  detail: string;
  repo: string;
  createdAt: string;
};

export type GitHubSnapshot = {
  fetchedAt: number;
  profile: GitHubProfileStats;
  repos: GitHubRepo[];
  languages: { name: string; share: number; count: number }[];
  events: GitHubActivityEvent[];
  eventTotal: number;
  pushes: number;
  pullRequests: number;
  lastActiveAt: string | null;
  weeks: number[];
};

export class GitHubDataError extends Error {}

/* ------------------------------------------------------------------ */
/* Owner-provided, verified project information (not GitHub statistics) */
/* ------------------------------------------------------------------ */

export type FeaturedEngineeringProject = {
  name: string;
  status: "completed" | "learning" | "progress";
  statusLabel: string;
  description: string;
  tech: string[];
  repoUrl: string | null;
};

export const featuredEngineeringProjects: FeaturedEngineeringProject[] = [
  {
    name: "Arduino Smart Parking System",
    status: "completed",
    statusLabel: "Completed practical project",
    description:
      "An Arduino-based parking management system that detects vehicles with ultrasonic sensors, monitors parking occupancy and controls an automated entrance gate with a servo motor.",
    tech: ["Arduino Uno", "C++", "Ultrasonic sensors", "Servo motor", "I2C LCD", "LEDs & buzzer"],
    repoUrl: null,
  },
  {
    name: "ESP32 Smart Parking / IoT",
    status: "learning",
    statusLabel: "Learning and development",
    description:
      "Exploring how ESP32-based systems can monitor parking spaces and communicate sensor information to a remote dashboard — sensor management, state-based logic, connectivity and real-time monitoring.",
    tech: ["ESP32", "C++", "Ultrasonic sensors", "IoT concepts", "Dashboard integration"],
    repoUrl: null,
  },
];

export const engineeringInterests: { name: string; caption: string }[] = [
  { name: "Embedded Systems", caption: "Firmware, sensors & control" },
  { name: "Robotics", caption: "Automation & actuation" },
  { name: "IoT", caption: "Connected devices" },
  { name: "Software Development", caption: "Applications & tooling" },
  { name: "Artificial Intelligence", caption: "Intelligent systems" },
];

/* ------------------------------------------------------------------ */
/* Identity                                                            */
/* ------------------------------------------------------------------ */

export function resolveGitHubIdentity(content: SiteContent): GitHubIdentity {
  const githubUrl = content.social_links.find((social) => social.label.trim().toLowerCase() === "github")?.url ?? "";
  const match = githubUrl.match(/^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38})\/?$/i);
  const username = match?.[1] ?? GITHUB_USERNAME_FALLBACK;
  const linkedInUrl = content.social_links.find((social) => social.label.trim().toLowerCase() === "linkedin")?.url ?? "";
  const hasRealLinkedIn = /^https:\/\/(www\.)?linkedin\.com\/in\/[^/\s]+\/?$/i.test(linkedInUrl) && !/your-|example|placeholder/i.test(linkedInUrl);
  return {
    username,
    profileUrl: `https://github.com/${username}`,
    repositoriesUrl: `https://github.com/${username}?tab=repositories`,
    linkedInUrl: hasRealLinkedIn ? linkedInUrl : LINKEDIN_URL_FALLBACK,
  };
}

/* ------------------------------------------------------------------ */
/* Raw payload helpers (external data is untrusted — validate fields)  */
/* ------------------------------------------------------------------ */

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as UnknownRecord) : null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function asIsoDate(value: unknown): string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : "";
}

async function fetchGitHubJson(path: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${GITHUB_API}${path}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "daniel-joseph-portfolio" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    throw new GitHubDataError("Could not reach the GitHub API.");
  }
  if (response.status === 403 || response.status === 429) {
    throw new GitHubDataError("The GitHub API rate limit was reached for this server.");
  }
  if (!response.ok) {
    throw new GitHubDataError(`The GitHub API responded with status ${response.status}.`);
  }
  return response.json();
}

function parseProfile(payload: unknown, identity: GitHubIdentity): GitHubProfileStats {
  const record = asRecord(payload);
  return {
    username: identity.username,
    publicRepos: Math.max(0, Math.trunc(asNumber(record?.public_repos))),
    followers: Math.max(0, Math.trunc(asNumber(record?.followers))),
    following: Math.max(0, Math.trunc(asNumber(record?.following))),
  };
}

function parseRepos(payload: unknown): GitHubRepo[] {
  if (!Array.isArray(payload)) return [];
  return payload
    .map((item): GitHubRepo | null => {
      const repo = asRecord(item);
      if (!repo) return null;
      return {
        name: asString(repo.name),
        url: /^https:\/\/github\.com\//.test(asString(repo.html_url)) ? asString(repo.html_url) : "",
        description: asString(repo.description).trim(),
        language: asString(repo.language),
        stars: Math.max(0, Math.trunc(asNumber(repo.stargazers_count))),
        homepage: /^https?:\/\//.test(asString(repo.homepage)) ? asString(repo.homepage) : "",
        updatedAt: asIsoDate(repo.pushed_at) || asIsoDate(repo.updated_at),
        isFork: repo.fork === true,
      };
    })
    .filter((repo): repo is GitHubRepo => Boolean(repo && repo.name && repo.url && !repo.isFork))
    .sort((a, b) => ((Date.parse(a.updatedAt) || 0) - (Date.parse(b.updatedAt) || 0)) * -1)
    .slice(0, REPO_LIMIT);
}

function parseEventVerb(type: string, payload: UnknownRecord): { verb: string; detail: string } {
  const action = asString(payload.action);
  const ref = asString(payload.ref).replace(/^refs\/heads\//, "");
  const refType = asString(payload.ref_type);
  switch (type) {
    case "PushEvent":
      return { verb: "push", detail: ref ? `→ ${ref}` : "" };
    case "PullRequestEvent":
      return { verb: "pull request", detail: action ? `· ${action}` : "" };
    case "CreateEvent":
      return { verb: "created", detail: refType || "repository" };
    case "WatchEvent":
      return { verb: "starred", detail: "" };
    case "ForkEvent":
      return { verb: "forked", detail: "" };
    case "IssuesEvent":
      return { verb: "issue", detail: action ? `· ${action}` : "" };
    case "ReleaseEvent":
      return { verb: "release", detail: "" };
    default:
      return { verb: "activity", detail: type.replace(/Event$/, "") };
  }
}

function parseEvents(payload: unknown, now: number): Pick<GitHubSnapshot, "events" | "eventTotal" | "pushes" | "pullRequests" | "lastActiveAt" | "weeks"> {
  const list = Array.isArray(payload) ? payload : [];
  const windowStart = now - EVENT_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const events: GitHubActivityEvent[] = [];
  let pushes = 0;
  let pullRequests = 0;
  const weekBuckets = new Array<number>(ACTIVITY_WEEKS).fill(0);

  for (const item of list) {
    const record = asRecord(item);
    if (!record) continue;
    const createdAt = asIsoDate(record.created_at);
    const timestamp = createdAt ? Date.parse(createdAt) : Number.NaN;
    if (!createdAt || Number.isNaN(timestamp) || timestamp < windowStart || timestamp > now) continue;
    const repoRecord = asRecord(record.repo);
    const repoName = asString(repoRecord?.name);
    const type = asString(record.type);
    const { verb, detail } = parseEventVerb(type, asRecord(record.payload) ?? {});
    events.push({
      id: `${record.id ?? `${type}-${createdAt}-${repoName}`}`,
      verb,
      detail,
      repo: repoName.includes("/") ? repoName.slice(repoName.indexOf("/") + 1) : repoName,
      createdAt,
    });
    if (type === "PushEvent") pushes += 1;
    if (type === "PullRequestEvent") pullRequests += 1;
    const weekIndex = Math.min(ACTIVITY_WEEKS - 1, Math.floor((now - timestamp) / weekMs));
    weekBuckets[weekIndex] += 1;
  }

  events.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return {
    events: events.slice(0, 6),
    eventTotal: events.length,
    pushes,
    pullRequests,
    lastActiveAt: events[0]?.createdAt ?? null,
    weeks: weekBuckets.reverse(),
  };
}

function parseLanguages(repos: GitHubRepo[]): GitHubSnapshot["languages"] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  if (!total) return [];
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count, share: Math.round((count / total) * 100) }));
}

/* ------------------------------------------------------------------ */
/* Cached snapshot                                                     */
/* ------------------------------------------------------------------ */

let cache: { username: string; at: number; snapshot: GitHubSnapshot } | null = null;

export async function getGitHubSnapshot(identity: GitHubIdentity): Promise<GitHubSnapshot> {
  const now = Date.now();
  if (cache && cache.username === identity.username && now - cache.at < GITHUB_CACHE_TTL_MS) {
    return cache.snapshot;
  }
  try {
    const [profilePayload, reposPayload, eventsPayload] = await Promise.all([
      fetchGitHubJson(`/users/${identity.username}`),
      fetchGitHubJson(`/users/${identity.username}/repos?per_page=100&sort=pushed`),
      fetchGitHubJson(`/users/${identity.username}/events/public?per_page=${EVENT_PAGE_SIZE}`),
    ]);
    const repos = parseRepos(reposPayload);
    const snapshot: GitHubSnapshot = {
      fetchedAt: now,
      profile: parseProfile(profilePayload, identity),
      repos,
      languages: parseLanguages(repos),
      ...parseEvents(eventsPayload, now),
    };
    cache = { username: identity.username, at: now, snapshot };
    return snapshot;
  } catch (error) {
    // Serve the last good snapshot for up to a day before showing the error state.
    if (cache && cache.username === identity.username && now - cache.at < GITHUB_STALE_MAX_MS) {
      return cache.snapshot;
    }
    throw error instanceof GitHubDataError ? error : new GitHubDataError("Live GitHub data is temporarily unavailable.");
  }
}

/* ------------------------------------------------------------------ */
/* Presentation helpers (server-rendered, no client JS needed)         */
/* ------------------------------------------------------------------ */

export function formatRelativeDate(iso: string, now: number): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return "";
  const days = Math.floor((now - timestamp) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return new Date(timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatSyncTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
}

const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  C: "#a8b9cc",
  "C++": "#f34b7d",
  "C#": "#178600",
  Arduino: "#bd79d8",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Dart: "#00b4ab",
  Java: "#b07219",
  Kotlin: "#a97bff",
  Go: "#00add8",
  Rust: "#dea584",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Swift: "#f05138",
  SQL: "#e38c00",
};

export function languageColor(name: string): string {
  return languageColors[name] ?? "var(--portfolio-accent)";
}
