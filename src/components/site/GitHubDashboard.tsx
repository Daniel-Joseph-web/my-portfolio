import { ArrowUpRight, Bot, BrainCircuit, CircuitBoard, Clock, Code2, Cpu, FolderGit2, RadioTower, Star } from "lucide-react";
import { SocialIcon } from "@/components/site/SocialIcon";
import { CountUp } from "@/components/site/CountUp";
import {
  engineeringInterests,
  featuredEngineeringProjects,
  formatRelativeDate,
  formatSyncTime,
  getGitHubSnapshot,
  GitHubDataError,
  languageColor,
  resolveGitHubIdentity,
  type GitHubIdentity,
  type GitHubSnapshot,
} from "@/lib/github";
import type { SiteContent } from "@/types/portfolio";

const interestIcons = [Cpu, RadioTower, Bot, Code2, BrainCircuit];

function GitHubSkeletonPanel() {
  return (
    <div className="github-panel github-panel--skeleton" aria-hidden="true">
      <div className="github-panel-top">
        <span className="github-panel-dots"><i /><i /><i /></span>
        <code className="github-panel-title">syncing github data…</code>
        <span className="github-panel-live github-panel-live--syncing"><i />SYNCING</span>
      </div>
      <div className="github-stats-grid">
        {[0, 1, 2, 3].map((index) => (
          <div className="github-stat" key={index}>
            <span className="skeleton-bar skeleton-bar--number" />
            <span className="skeleton-bar" />
          </div>
        ))}
      </div>
      <div className="github-panel-body">
        <span className="skeleton-bar skeleton-bar--wide" />
        <span className="skeleton-bar skeleton-bar--strip" />
      </div>
    </div>
  );
}

function GitHubErrorPanel({ identity, message }: { identity: GitHubIdentity; message: string }) {
  return (
    <div className="github-panel github-panel--error" data-reveal>
      <div className="github-panel-top">
        <span className="github-panel-dots"><i /><i /><i /></span>
        <code className="github-panel-title">gh: live data unavailable</code>
        <span className="github-panel-live github-panel-live--offline"><i />OFFLINE</span>
      </div>
      <div className="github-panel-body github-error-body">
        <p className="github-error-message">{message} The dashboard will be back shortly — my repositories are always available on GitHub.</p>
        <a className="button button--primary" href={identity.profileUrl} target="_blank" rel="noreferrer">
          Open github.com/{identity.username} <ArrowUpRight size={14} />
        </a>
      </div>
    </div>
  );
}

function StatTile({ value, label, caption }: { value: number; label: string; caption: string }) {
  return (
    <div className="github-stat">
      <strong><CountUp value={value} /></strong>
      <span>{label}</span>
      <small>{caption}</small>
    </div>
  );
}

function FeaturedProjectCard({ project }: { project: (typeof featuredEngineeringProjects)[number] }) {
  return (
    <article className="github-featured">
      <div className="github-featured-top">
        <span className={`github-status github-status--${project.status}`}><i />{project.statusLabel}</span>
        <CircuitBoard size={18} strokeWidth={1.4} className="github-featured-icon" aria-hidden="true" />
      </div>
      <h4>{project.name}</h4>
      <p>{project.description}</p>
      <ul className="tag-list github-tech-list" aria-label="Technologies used">
        {project.tech.map((item) => <li key={item}>{item}</li>)}
      </ul>
      {project.repoUrl && (
        <a className="github-repo-link" href={project.repoUrl} target="_blank" rel="noreferrer">
          View repository <ArrowUpRight size={13} />
        </a>
      )}
    </article>
  );
}

function RepoCard({ repo, now }: { repo: GitHubSnapshot["repos"][number]; now: number }) {
  return (
    <a className="github-repo-card" href={repo.url} target="_blank" rel="noreferrer" aria-label={`Open the ${repo.name} repository on GitHub`}>
      <span className="github-repo-name"><FolderGit2 size={15} strokeWidth={1.6} aria-hidden="true" />{repo.name}</span>
      {repo.description && <p>{repo.description}</p>}
      {!repo.description && <p className="github-repo-desc-empty">No description yet.</p>}
      <span className="github-repo-meta">
        {repo.language && <span className="github-repo-lang"><i style={{ background: languageColor(repo.language) }} />{repo.language}</span>}
        <span className="github-repo-stars"><Star size={12} strokeWidth={1.6} aria-hidden="true" />{repo.stars}</span>
        <time dateTime={repo.updatedAt || undefined}><Clock size={11} strokeWidth={1.6} aria-hidden="true" />Updated {formatRelativeDate(repo.updatedAt, now)}</time>
      </span>
    </a>
  );
}

function ActivityFeed({ snapshot }: { snapshot: GitHubSnapshot }) {
  if (!snapshot.events.length) {
    return <p className="github-empty">No recent public activity in the last 90 days — new experiments are being prepared.</p>;
  }
  return (
    <div className="github-feed" data-reveal>
      <code className="github-feed-command">git log --public --since=&quot;90 days ago&quot;<span className="github-cursor" aria-hidden="true" /></code>
      <ul className="github-feed-list">
        {snapshot.events.map((event) => (
          <li key={event.id}>
            <span className="github-feed-verb">{event.verb} {event.detail}</span>
            <span className="github-feed-repo">{event.repo}</span>
            <time dateTime={event.createdAt}>{formatRelativeDate(event.createdAt, snapshot.fetchedAt)}</time>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LanguageBar({ snapshot }: { snapshot: GitHubSnapshot }) {
  if (!snapshot.languages.length) return null;
  return (
    <div className="github-languages">
      <span className="github-panel-label">LANGUAGE DISTRIBUTION</span>
      <div
        className="github-lang-bar"
        role="img"
        aria-label={`Primary languages across public repositories: ${snapshot.languages.map((language) => `${language.name} ${language.share}%`).join(", ")}`}
      >
        {snapshot.languages.map((language, index) => (
          <i key={language.name} style={{ width: `${language.share}%`, background: languageColor(language.name), "--delay": `${index * 130}ms` } as React.CSSProperties} />
        ))}
      </div>
      <ul className="github-lang-legend">
        {snapshot.languages.map((language) => (
          <li key={language.name}><i style={{ background: languageColor(language.name) }} />{language.name}<small>{language.share}%</small></li>
        ))}
      </ul>
    </div>
  );
}

function ActivityStrip({ snapshot }: { snapshot: GitHubSnapshot }) {
  const peak = Math.max(1, ...snapshot.weeks);
  return (
    <div className="github-activity-strip">
      <div className="github-activity-head">
        <span className="github-panel-label">PUBLIC ACTIVITY — LAST {12} WEEKS</span>
        <span className="github-activity-summary">
          {snapshot.pushes} pushes · {snapshot.pullRequests} pull requests
          {snapshot.lastActiveAt ? ` · last active ${formatRelativeDate(snapshot.lastActiveAt, snapshot.fetchedAt)}` : ""}
        </span>
      </div>
      {snapshot.eventTotal > 0 ? (
        <div className="github-weeks" aria-hidden="true">
          {snapshot.weeks.map((count, index) => (
            <i
              key={index}
              style={{ "--h": `${Math.max(8, Math.round((count / peak) * 100))}%`, "--delay": `${index * 55}ms` } as React.CSSProperties}
            />
          ))}
        </div>
      ) : (
        <p className="github-empty">No recent public activity — the next experiment is in progress.</p>
      )}
      <small className="github-activity-caption">
        {snapshot.eventTotal} public events in the last 90 days, from the most recent GitHub activity feed.
      </small>
    </div>
  );
}

async function DashboardContent({ content }: { content: SiteContent }) {
  const identity = resolveGitHubIdentity(content);
  let snapshot: GitHubSnapshot;
  try {
    snapshot = await getGitHubSnapshot(identity);
  } catch (error) {
    const message = error instanceof GitHubDataError ? `${error.message}` : "Live GitHub data is temporarily unavailable.";
    return <GitHubErrorPanel identity={identity} message={message} />;
  }
  const { profile } = snapshot;

  return (
    <>
      {/* B. GitHub statistics dashboard */}
      <div className="github-panel" data-reveal>
        <div className="github-panel-top">
          <span className="github-panel-dots" aria-hidden="true"><i /><i /><i /></span>
          <code className="github-panel-title">gh api users/{profile.username} — public engineering data</code>
          <span className="github-panel-live"><i />LIVE · SYNCED {formatSyncTime(snapshot.fetchedAt)} UTC</span>
        </div>
        <div className="github-stats-grid">
          <StatTile value={profile.publicRepos} label="PUBLIC REPOSITORIES" caption="open-source & project code" />
          <StatTile value={profile.followers} label="FOLLOWERS" caption="on GitHub" />
          <StatTile value={profile.following} label="FOLLOWING" caption="engineers & builders" />
          <StatTile value={snapshot.eventTotal} label="PUBLIC EVENTS · 90D" caption="pushes, PRs & creations" />
        </div>
        <div className="github-panel-body">
          <LanguageBar snapshot={snapshot} />
          <ActivityStrip snapshot={snapshot} />
        </div>
      </div>

      {/* C. Featured engineering projects */}
      <div className="github-subhead" data-reveal>
        <span className="section-index">SELECTED ENGINEERING PROJECTS</span>
        <h3>Featured builds.</h3>
      </div>
      <div className="github-featured-grid">
        {featuredEngineeringProjects.map((project, index) => (
          <div key={project.name} data-reveal style={{ "--reveal-delay": `${index * 110}ms` } as React.CSSProperties}>
            <FeaturedProjectCard project={project} />
          </div>
        ))}
      </div>

      {/* D. Repository explorer */}
      <div className="github-subhead github-subhead--split" data-reveal>
        <div>
          <span className="section-index">REPOSITORY EXPLORER</span>
          <h3>Public repositories.</h3>
        </div>
        <a className="text-link" href={identity.repositoriesUrl} target="_blank" rel="noreferrer">View all repositories <ArrowUpRight size={15} /></a>
      </div>
      {snapshot.repos.length ? (
        <div className="github-repos-grid">
          {snapshot.repos.map((repo, index) => (
            <div key={repo.url} data-reveal style={{ "--reveal-delay": `${index * 80}ms` } as React.CSSProperties}>
              <RepoCard repo={repo} now={snapshot.fetchedAt} />
            </div>
          ))}
        </div>
      ) : (
        <p className="github-empty">Public repositories are being prepared — check back soon or visit GitHub directly.</p>
      )}

      {/* Live activity feed */}
      <div className="github-subhead" data-reveal>
        <span className="section-index">COMMIT LOG</span>
        <h3>Latest activity.</h3>
      </div>
      <ActivityFeed snapshot={snapshot} />

      {/* E. Engineering interests */}
      <div className="github-interests" data-reveal>
        <span className="section-index">ENGINEERING INTERESTS</span>
        <ul>
          {engineeringInterests.map((interest, index) => {
            const Icon = interestIcons[index] ?? Cpu;
            return (
              <li key={interest.name}>
                <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
                <div><strong>{interest.name}</strong><small>{interest.caption}</small></div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* F. Final call-to-action */}
      <div className="github-cta" data-reveal>
        <span className="section-index">OPEN TO COLLABORATION</span>
        <h3>Let&apos;s Build Something <em>Meaningful.</em></h3>
        <p>I&apos;m interested in engineering collaboration, practical projects, internships and opportunities to develop technology that solves real-world problems.</p>
        <div className="github-cta-actions">
          <a className="button button--primary" href={identity.profileUrl} target="_blank" rel="noreferrer">
            <SocialIcon label="GitHub" className="github-cta-brand-icon" /> Explore GitHub <ArrowUpRight size={14} />
          </a>
          <a className="github-cta-ghost" href={identity.linkedInUrl} target="_blank" rel="noreferrer">
            <SocialIcon label="LinkedIn" className="github-cta-brand-icon" /> Connect on LinkedIn <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </>
  );
}

export function GitHubDashboardSkeleton({ content }: { content: SiteContent }) {
  const identity = resolveGitHubIdentity(content);
  return (
    <section className="github-section section-wrap" id="github" aria-label="GitHub engineering workspace">
      <div className="details-heading" data-reveal>
        <span className="section-index">02 — GITHUB · ENGINEERING WORKSPACE</span>
        <h2 id="github-title">My Engineering <em>Workspace.</em></h2>
        <p>Explore my code, engineering experiments, technical projects and continuous development journey.</p>
      </div>
      <div className="github-identity" data-reveal>
        <span className="github-user-chip"><SocialIcon label="GitHub" className="github-chip-icon" />@{identity.username}</span>
        <a className="text-link" href={identity.profileUrl} target="_blank" rel="noreferrer">Explore my repositories on GitHub <ArrowUpRight size={15} /></a>
      </div>
      <GitHubSkeletonPanel />
    </section>
  );
}

export async function GitHubDashboard({ content }: { content: SiteContent }) {
  const identity = resolveGitHubIdentity(content);
  return (
    <section className="github-section section-wrap" id="github" aria-labelledby="github-title">
      {/* A. Section introduction */}
      <div className="details-heading" data-reveal>
        <span className="section-index">02 — GITHUB · ENGINEERING WORKSPACE</span>
        <h2 id="github-title">My Engineering <em>Workspace.</em></h2>
        <p>Explore my code, engineering experiments, technical projects and continuous development journey.</p>
      </div>
      <div className="github-identity" data-reveal>
        <span className="github-user-chip"><SocialIcon label="GitHub" className="github-chip-icon" />@{identity.username}</span>
        <a className="text-link" href={identity.profileUrl} target="_blank" rel="noreferrer">Explore my repositories on GitHub <ArrowUpRight size={15} /></a>
      </div>
      <DashboardContent content={content} />
    </section>
  );
}
