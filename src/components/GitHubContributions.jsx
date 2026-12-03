import { useEffect, useMemo, useRef, useState } from "react";
import Inertial from "./Inertial";
import "../styles/github.css";

const API_URL =
  "https://github-contributions-api.jogruber.de/v4/sanudking?y=last";
const GITHUB_URL = "https://github.com/sanudking";
const CACHE_KEY = "github-contributions:sanudking";

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(iso) {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function sliceLast12Months(contributions) {
  if (!contributions.length) return [];
  const last = new Date(`${contributions[contributions.length - 1].date}T00:00:00`);
  const minYM = last.getFullYear() * 12 + last.getMonth() - 11;
  return contributions.filter((day) => {
    const d = new Date(`${day.date}T00:00:00`);
    return d.getFullYear() * 12 + d.getMonth() >= minYM;
  });
}

function buildWeeks(contributions) {
  const recent = sliceLast12Months(contributions);
  if (!recent.length) return [];

  // The range may not start on a Sunday, so pad the first column with
  // empty cells to keep every column aligned to real weekdays.
  const leading = new Date(`${recent[0].date}T00:00:00`).getDay();
  const cells = [
    ...Array.from({ length: leading }, () => null),
    ...recent,
  ];

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

function GitHubContributions() {
  const bodyRef = useRef(null);
  const [contributions, setContributions] = useState(null);
  const [total, setTotal] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadContributions() {
      try {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed.days) && typeof parsed.lastYear === "number") {
            setContributions(parsed.days);
            setTotal(parsed.lastYear);
          }
        }
      } catch {
        // Ignore storage errors (private mode / quota).
      }

      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (cancelled) return;

        const days = Array.isArray(data.contributions) ? data.contributions : [];
        const lastYear =
          data.total?.lastYear ??
          days.reduce((sum, day) => sum + (day.count ?? 0), 0);

        setContributions(days);
        setTotal(lastYear);
        setFailed(false);

        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ days, lastYear }));
        } catch {
          // Ignore storage errors.
        }
      } catch (err) {
        console.error("Error fetching GitHub contributions:", err);
        if (!cancelled) {
          setContributions((current) => {
            if (current === null) setFailed(true);
            return current;
          });
        }
      }
    }

    loadContributions();

    return () => {
      cancelled = true;
    };
  }, []);

  const weeks = useMemo(
    () => (contributions ? buildWeeks(contributions) : []),
    [contributions]
  );

  // Label the column where each new month first appears, like GitHub does.
  // Dedupe on year + month: the range spans two Novembers (a partial one at
  // each edge), so keying on the month alone would swallow the current one.
  const monthLabels = useMemo(() => {
    const seen = new Set();
    const raw = weeks.map((week) => {
      const first = week.find(Boolean);
      if (!first) return "";
      const date = new Date(`${first.date}T00:00:00`);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (seen.has(key)) return "";
      seen.add(key);
      return MONTH_LABELS[date.getMonth()];
    });

    // Prevent close month labels (e.g. a 1-2 week partial month) from overlapping.
    let lastShown = -Infinity;
    return raw.map((label, i) => {
      if (!label) return "";
      const nextLabelIndex = raw.findIndex((other, j) => j > i && other);
      if (i === 0 && nextLabelIndex !== -1 && nextLabelIndex - i < 3) {
        return "";
      }
      if (i - lastShown < 3) {
        return "";
      }
      lastShown = i;
      return label;
    });
  }, [weeks]);

  const columnCount = weeks.length || 53;
  const showPlaceholder = contributions === null;

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [columnCount, contributions]);

  return (
    <section id="github" className="section github-section">
      <Inertial className="inertial-block" depth={0.8} lag={5}>
        <div className="section-head">
          <span className="eyebrow">Open source</span>
          <h2 className="section-title">Contribution activity</h2>
          <p className="section-sub">
            {failed ? (
              <>
                Live contribution graph is temporarily unavailable — view on{" "}
                <a
                  className="github-link"
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                .
              </>
            ) : total === null ? (
              "Loading the last year of commits, reviews and issues…"
            ) : (
              <>
                <strong>{total}</strong> contributions in the last year on{" "}
                <a
                  className="github-link"
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                .
              </>
            )}
          </p>
        </div>
      </Inertial>

      <Inertial className="inertial-block" depth={0.5} lag={4}>
        <div className="github-card card">
          <div className="github-body" ref={bodyRef}>
            <div className="github-plot">
              <div
                className="github-months"
                aria-hidden="true"
                style={{
                  gridTemplateColumns: `repeat(${columnCount}, minmax(var(--cell), 1fr))`,
                }}
              >
                {showPlaceholder
                  ? Array.from({ length: columnCount }, (_, i) => (
                      <span key={i} />
                    ))
                  : monthLabels.map((label, i) => <span key={i}>{label}</span>)}
              </div>

              <div
                className="github-grid"
                style={{
                  gridTemplateColumns: `repeat(${columnCount}, minmax(var(--cell), 1fr))`,
                }}
                role="img"
                aria-label={
                  failed
                    ? "GitHub contribution graph unavailable"
                    : showPlaceholder
                      ? "Loading GitHub contribution activity"
                      : `${total} GitHub contributions in the last year`
                }
              >
                {showPlaceholder
                  ? Array.from({ length: columnCount * 7 }, (_, i) => (
                      <span
                        key={i}
                        className="github-cell"
                        data-level="0"
                      />
                    ))
                  : weeks.map((week, weekIndex) =>
                      week.map((day, dayIndex) => (
                        <span
                          key={`${weekIndex}-${dayIndex}`}
                          className="github-cell"
                          data-level={day ? day.level : 0}
                          title={
                            day
                              ? `${day.count} contribution${
                                  day.count === 1 ? "" : "s"
                                } on ${formatDate(day.date)}`
                              : undefined
                          }
                        />
                      ))
                    )}
              </div>
            </div>
          </div>

          <div className="github-footer">
            <span className="github-legend" aria-hidden="true">
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <span key={level} className="github-cell" data-level={level} />
              ))}
              <span>More</span>
            </span>
            <a
              className="github-link"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </Inertial>
    </section>
  );
}

export default GitHubContributions;
