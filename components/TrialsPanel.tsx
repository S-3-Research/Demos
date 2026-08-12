"use client";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TrialReport {
  result: boolean;
  filter_type: string;
  result_text: string;
}

export interface FacilityLocation {
  city: string | null;
  state: string | null;
  country: string | null;
  zipcode: string | null;
  coordinate: { lon: string; lat: string } | null;
}

export interface MatchedLocation {
  facility_info: {
    facility_location: FacilityLocation;
    facility_name: string;
    facility_recruitment_status: string | null;
  };
  distance: { value: number; unit: string };
}

export interface ClinicalTrial {
  id: string;
  title: string;
  recruitment_status: string;
  sex: string;
  link: string;
  start_date: { year: number; month: number; day: number } | null;
  end_date: { year: number; month: number; day: number } | null;
  conditions: string[];
  min_age: number;
  max_age: number;
  standard_age: string[];
  phases: string[] | null;
  intervention_types: string[] | null;
  eligibility_summary: string;
  study_type: string;
  allow_healthy_volunteers: boolean;
}

export interface TrialMatch {
  clinical_trial: ClinicalTrial;
  reports: TrialReport[] | null;
  matched_locations: MatchedLocation[] | null;
  rank: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FILTER_LABELS: Record<string, string> = {
  age: "Age",
  min_age: "Min Age",
  max_age: "Max Age",
  sex: "Sex",
  city: "City",
  state: "State",
  country: "Country",
  zipcode: "Zip",
  county: "County",
  conditions: "Conditions",
  pref_distance: "Max Distance",
  drive_duration: "Max Drive",
  phases: "Phase",
  intervention_types: "Type",
};

const IGNORED_FILTERS = new Set(["top_n", "page"]);

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  recruiting: {
    label: "Recruiting",
    color:
      "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
  active_not_recruiting: {
    label: "Active",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  },
  completed: {
    label: "Completed",
    color:
      "bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-400",
  },
  not_yet_recruiting: {
    label: "Starting Soon",
    color:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  terminated: {
    label: "Terminated",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function capitalize(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatPhase(p: string) {
  return p.replace("phase", "Ph ");
}

// ─── Component ────────────────────────────────────────────────────────────────

interface TrialsPanelProps {
  trials: TrialMatch[];
  filters: Record<string, unknown>;
  total?: number;
  onClose: () => void;
  onEditFilters?: () => void;
  onSendMessage?: (text: string) => void;
}

export function TrialsPanel({ trials, filters, total, onClose, onEditFilters, onSendMessage }: TrialsPanelProps) {
  // Build the applied-filters chip list from the invocation params
  const appliedFilters = Object.entries(filters)
    .filter(([key, value]) => {
      if (IGNORED_FILTERS.has(key)) return false;
      if (value === undefined || value === null || value === "") return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (key === "sex" && value === "all") return false;
      return FILTER_LABELS[key] !== undefined;
    })
    .map(([key, value]) => {
      let displayValue: string;
      if (Array.isArray(value)) {
        displayValue = (value as string[]).map(capitalize).join(", ");
      } else if (key === "pref_distance") {
        displayValue = `${value} mi`;
      } else if (key === "drive_duration") {
        displayValue = `${value}h drive`;
      } else {
        displayValue = capitalize(String(value));
      }
      return { key, label: FILTER_LABELS[key], value: displayValue };
    });

  const currentPage = Number(filters.page) || 1;
  const displayTotal = total ?? trials.length;

  return (
    <div className="h-full flex flex-col min-h-0 overflow-hidden rounded-3xl border border-slate-200/60 dark:border-slate-700/60 shadow-2xl bg-slate-50 dark:bg-slate-900">
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-6 py-3 shrink-0">
        {/* Left: icon + title */}
        <div className="flex items-center gap-3 min-w-0">
          <svg
            className="w-5 h-5 text-blue-600 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            />
          </svg>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 leading-tight">
              Showing{" "}
              <span className="text-blue-600 dark:text-blue-400">{trials.length}</span>
              <span className="text-slate-400 dark:text-slate-500">/{displayTotal}</span>
              {" "}matched trials
            </h2>
            {currentPage > 1 && (
              <p className="text-xs text-slate-400 dark:text-slate-500">Page {currentPage}</p>
            )}
          </div>
        </div>

        {/* Right: prev / next / close */}
        <div className="flex items-center gap-0.5 shrink-0">
          {/* Prev page */}
          <div className="relative group">
            <button
              onClick={() => onSendMessage?.(`Show previous page of clinical trials (page ${currentPage - 1})`)}
              disabled={currentPage <= 1}
              className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="absolute top-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
              Previous page
            </div>
          </div>

          {/* Next page */}
          <div className="relative group">
            <button
              onClick={() => onSendMessage?.(`Show next page of clinical trials (page ${currentPage + 1})`)}
              className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Next page"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <div className="absolute top-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 bg-slate-800 dark:bg-slate-700 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
              Next page
            </div>
          </div>

          {/* Close */}
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-3xl leading-none ml-1"
            aria-label="Close trials panel"
          >
            ×
          </button>
        </div>
      </div>

      {/* ── Applied Filters ── */}
      {appliedFilters.length > 0 && (
        <div className="px-6 py-3 shrink-0">
          <div className="flex items-center justify-between mb-0">
            {/* <p className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Applied Filters
            </p> */}
            <div className="flex flex-wrap gap-2">
              {appliedFilters.map((f) => (
                <span
                  key={f.key}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 text-sm font-medium"
                >
                  <span className="text-slate-400 dark:text-slate-500">
                    {f.label}:
                  </span>
                  {f.value}
                </span>
              ))}
            </div>
            {onEditFilters && (
              <button
                onClick={onEditFilters}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors font-medium"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Trials List ── */}
      <div
        className="flex-1 overflow-y-auto px-5 py-4 space-y-4"
        style={{ maskImage: 'linear-gradient(to bottom, transparent 0px, black 28px, black calc(100% - 28px), transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0px, black 28px, black calc(100% - 28px), transparent 100%)' }}
      >
        {trials.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
            <svg
              className="w-12 h-12"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <p className="text-base">No trials found for these criteria</p>
          </div>
        ) : (
          trials.map((trial) => {
            const ct = trial.clinical_trial;
            const statusInfo = STATUS_CONFIG[ct.recruitment_status] ?? {
              label: capitalize(ct.recruitment_status.replace(/_/g, " ")),
              color:
                "bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-400",
            };

            // Nearest location by distance
            const matchedLocations = trial.matched_locations ?? [];
            const nearest =
              matchedLocations.length > 0
                ? matchedLocations.reduce((a, b) =>
                    a.distance.value < b.distance.value ? a : b
                  )
                : null;

            const reports = trial.reports ?? [];
            const allPassed = reports.length > 0 && reports.every((r) => r.result);

            return (
              <div
                key={ct.id}
                className="flex flex-col gap-3.5 p-5 rounded-2xl bg-white/60 dark:bg-slate-800/30 backdrop-blur-md border border-white/80 dark:border-slate-700/40 shadow-sm hover:shadow-md hover:border-blue-300/70 dark:hover:border-blue-700/60 hover:bg-white/80 dark:hover:bg-slate-800/50 transition-all"
              >
                {/* Row 1: rank · status · phases · all-match badge */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-4xl font-bold text-slate-300 dark:text-slate-600 mr-0.5">
                    #{trial.rank}
                  </span>
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}
                  >
                    {statusInfo.label}
                  </span>
                  {(ct.phases ?? []).map((p) => (
                    <span
                      key={p}
                      className="inline-flex px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 text-sm font-medium"
                    >
                      {formatPhase(p)}
                    </span>
                  ))}
                  {allPassed && (
                    <span className="ml-auto inline-flex items-center gap-1 text-sm text-green-600 dark:text-green-400 font-medium shrink-0">
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      All criteria met
                    </span>
                  )}
                </div>

                {/* Title */}
                <a
                  href={ct.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-medium text-slate-800 dark:text-slate-100 leading-snug hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2"
                >
                  {ct.title}
                </a>

                {/* NCT ID · Age range · Sex */}
                <div className="flex items-center gap-2 text-sm text-slate-400 dark:text-slate-500 flex-wrap">
                  <span className="font-mono">{ct.id}</span>
                  <span>·</span>
                  <span>Ages {ct.min_age}–{ct.max_age}</span>
                  {ct.sex !== "all" && (
                    <>
                      <span>·</span>
                      <span className="capitalize">{ct.sex} only</span>
                    </>
                  )}
                </div>

                {/* Nearest location */}
                {nearest && (
                  <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                    <svg
                      className="w-4 h-4 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span className="capitalize">
                      {nearest.facility_info.facility_location.city},{" "}
                      {nearest.facility_info.facility_location.state}
                    </span>
                    <span className="text-blue-600 dark:text-blue-400 font-medium">
                      · {nearest.distance.value} {nearest.distance.unit}s away
                    </span>
                  </div>
                )}

                {/* Match-criteria chips */}
                <div className="flex flex-wrap gap-1.5">
                  {reports.map((report) => (
                    <span
                      key={report.filter_type}
                      title={report.result_text}
                      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-sm font-medium cursor-default ${
                        report.result
                          ? "text-green-700 bg-green-50 dark:bg-green-900/20 dark:text-green-400"
                          : "text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400"
                      }`}
                    >
                      {report.result ? "✓" : "✗"} {report.filter_type}
                    </span>
                  ))}
                </div>

                {/* CTA — 3 buttons */}
                <div className="flex gap-2 mt-1">
                  {/* Link */}
                  <a
                    href={ct.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/50 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    Link
                  </a>
                  {/* Summary */}
                  <button
                    onClick={() => onSendMessage?.(`Please provide a detailed summary of clinical trial #${trial.rank}: "${ct.title}" (${ct.id})`)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/50 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Summary
                  </button>
                  {/* Enroll */}
                  <a
                    href={`https://clinicaltrials.gov/study/${ct.id}?tab=contacts`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200/60 dark:border-blue-800/40 text-blue-700 dark:text-blue-300 text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                    Enroll
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
