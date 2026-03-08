import React from "react";

/* ── Reusable star polygon (EU-flag style, pointing up) ───────────────────── */
const StarPoly = ({ cx, cy }: { cx: number; cy: number }) => (
  <polygon
    transform={`translate(${cx},${cy})`}
    points="0,-2.6 0.6,-0.85 2.47,-0.81 0.99,0.32 1.53,2.1 0,1.04 -1.53,2.1 -0.99,0.32 -2.47,-0.81 -0.6,-0.85"
    fill="#FFCC00"
    aria-hidden="true"
  />
);

/* 12 stars evenly on a circle, radius r, centred at (cx,cy) */
const EUStars = ({ cx, cy, r }: { cx: number; cy: number; r: number }) =>
  Array.from({ length: 12 }).map((_, i) => {
    const rad = ((i * 30 - 90) * Math.PI) / 180;
    return (
      <StarPoly key={i} cx={cx + r * Math.cos(rad)} cy={cy + r * Math.sin(rad)} />
    );
  });

/* ── Individual badge icons ───────────────────────────────────────────────── */

/** GDPR – EU-flag inspired: navy bg, gold star ring, white padlock */
const GDPRIcon = () => (
  <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
    <rect width="48" height="48" rx="6" fill="#003399" />
    <EUStars cx={24} cy={24} r={14} />
    {/* padlock body */}
    <rect x="17" y="26" width="14" height="10" rx="2" fill="white" />
    {/* padlock shackle */}
    <path d="M19.5 26v-4a4.5 4.5 0 0 1 9 0v4" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
    {/* keyhole */}
    <circle cx="24" cy="31" r="1.5" fill="#003399" />
    <rect x="23.2" y="31" width="1.6" height="2.5" rx="0.8" fill="#003399" />
  </svg>
);

/** End-to-End Encrypted – emerald bg, white shield with lock */
const EncryptedIcon = () => (
  <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
    <rect width="48" height="48" rx="6" fill="#059669" />
    {/* shield */}
    <path
      d="M24 7L10 13v9.5C10 31.2 16.4 38.8 24 41c7.6-2.2 14-9.8 14-18.5V13L24 7z"
      fill="white"
      fillOpacity="0.2"
      stroke="white"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* lock body */}
    <rect x="18" y="24" width="12" height="9" rx="2" fill="white" />
    {/* lock shackle */}
    <path d="M20 24v-3.5a4 4 0 0 1 8 0V24" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* keyhole */}
    <circle cx="24" cy="28.5" r="1.4" fill="#059669" />
    <rect x="23.2" y="28.5" width="1.6" height="2.2" rx="0.8" fill="#059669" />
  </svg>
);

/** No AI Training – orange bg, white CPU chip with prohibition slash */
const NoTrainingIcon = () => (
  <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
    <rect width="48" height="48" rx="6" fill="#EA580C" />
    {/* chip body */}
    <rect x="14" y="14" width="20" height="20" rx="3" stroke="white" strokeWidth="1.8" fill="none" />
    {/* chip pins – top */}
    <line x1="19" y1="14" x2="19" y2="10" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="24" y1="14" x2="24" y2="10" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="29" y1="14" x2="29" y2="10" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    {/* chip pins – bottom */}
    <line x1="19" y1="34" x2="19" y2="38" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="24" y1="34" x2="24" y2="38" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="29" y1="34" x2="29" y2="38" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    {/* chip pins – left */}
    <line x1="14" y1="19" x2="10" y2="19" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="14" y1="29" x2="10" y2="29" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    {/* chip pins – right */}
    <line x1="34" y1="19" x2="38" y2="19" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="34" y1="29" x2="38" y2="29" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
    {/* inner circuit cross */}
    <circle cx="24" cy="24" r="3.5" stroke="white" strokeWidth="1.4" fill="none" />
    {/* prohibition slash */}
    <line x1="11" y1="37" x2="37" y2="11" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

/** One-Click Delete – violet bg, white bin with checkmark */
const DeleteIcon = () => (
  <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden="true">
    <rect width="48" height="48" rx="6" fill="#7C3AED" />
    {/* trash handle */}
    <path d="M18 14h12" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    {/* trash lid top line */}
    <path d="M12 18h24" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    {/* trash body */}
    <path
      d="M15 18l1.5 18a2 2 0 0 0 2 1.8h11a2 2 0 0 0 2-1.8L33 18"
      stroke="white"
      strokeWidth="1.8"
      strokeLinecap="round"
      fill="none"
    />
    {/* side lines inside bin */}
    <line x1="20" y1="22" x2="20.5" y2="33" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="28" y1="22" x2="27.5" y2="33" stroke="white" strokeWidth="1.4" strokeLinecap="round" />
    {/* checkmark badge */}
    <circle cx="36" cy="36" r="7" fill="#7C3AED" stroke="white" strokeWidth="1.5" />
    <polyline points="32.5,36 35,38.5 39.5,33.5" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ── Badge data ───────────────────────────────────────────────────────────── */
const BADGES = [
  {
    id: "gdpr",
    Icon: GDPRIcon,
    label: "GDPR",
    status: "Compliant",
    detail: "Full right to erasure and data portability supported",
    accent: "border-blue-200 dark:border-blue-900",
  },
  {
    id: "encrypted",
    Icon: EncryptedIcon,
    label: "End-to-End",
    status: "Encrypted",
    detail: "All data encrypted in transit with TLS 1.3",
    accent: "border-emerald-200 dark:border-emerald-900",
  },
  {
    id: "no-training",
    Icon: NoTrainingIcon,
    label: "AI Training",
    status: "Prohibited",
    detail: "Your data is never used to train or fine-tune AI models",
    accent: "border-orange-200 dark:border-orange-900",
  },
  {
    id: "delete",
    Icon: DeleteIcon,
    label: "One-Click",
    status: "Deletion",
    detail: "Erase all your data from every system instantly",
    accent: "border-violet-200 dark:border-violet-900",
  },
] as const;

/* ── Section ──────────────────────────────────────────────────────────────── */
export function TrustSection() {
  return (
    <section
      id="trust"
      aria-labelledby="trust-heading"
      className="py-20 px-6 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800/60"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">
            Privacy &amp; Security
          </p>
          <h2
            id="trust-heading"
            className="text-3xl font-bold text-gray-900 dark:text-white mb-4"
          >
            Trust and reliability
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-base max-w-xl mx-auto leading-relaxed">
            InterviewCopilot is built with an uncompromising commitment to your
            privacy. Your career data stays private — always.
          </p>
        </div>

        {/* Badges */}
        <ul
          role="list"
          aria-label="Trust and security certifications"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {BADGES.map(({ id, Icon, label, status, detail, accent }) => (
            <li key={id}>
              <div
                className={`flex items-center gap-4 rounded-2xl border ${accent} bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow overflow-hidden h-full`}
                title={detail}
              >
                {/* Colored icon slab */}
                <div className="pl-5 py-5 shrink-0">
                  <Icon />
                </div>
                {/* Text */}
                <div className="pr-5 py-4">
                  <p className="text-base font-bold text-gray-900 dark:text-white leading-tight tracking-tight">
                    {label}
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 mt-0.5">
                    {status}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Footer note */}
        <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-8">
          Questions about our security practices?{" "}
          <a
            href="mailto:privacy@interviewcopilot.io"
            className="underline underline-offset-2 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
          >
            Contact us
          </a>
        </p>
      </div>
    </section>
  );
}
