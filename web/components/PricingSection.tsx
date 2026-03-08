"use client";

import { useState } from "react";
import Link from "next/link";

type Billing = "monthly" | "annual";

const TIERS = [
  {
    name: "Free",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    tagline: "Get started with AI interview prep",
    monthly: 0,
    annual: 0,
    period: "",
    cta: "Get Started — No card",
    href: "/register",
    highlight: false,
    features: [
      "3 interview sessions per month",
      "1 active job application",
      "CV upload & STAR extraction",
      "Real-time answer suggestions",
      "Manual question input",
    ],
  },
  {
    name: "Pro",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    tagline: "For candidates serious about landing the role",
    monthly: 25,
    annual: 20,
    period: "/month",
    cta: "Start Free Trial",
    href: "/register",
    highlight: true,
    features: [
      "Unlimited interview sessions",
      "Unlimited job applications",
      "Real-time voice recognition",
      "JD skills gap analysis",
      "Full debrief & answer scoring",
      "Mock interview mode",
      "Performance analytics dashboard",
      "Priority email support",
    ],
  },
  {
    name: "Team",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    tagline: "For coaches, bootcamps & hiring teams",
    monthly: 49,
    annual: 39,
    period: "/seat",
    cta: "Contact Us",
    href: "/register",
    highlight: false,
    features: [
      "Everything in Pro",
      "Up to 10 team members",
      "Coach / manager dashboard",
      "Aggregated cohort insights",
      "Custom company question banks",
      "Bulk session management",
      "Dedicated onboarding",
      "Priority support",
    ],
  },
] as const;

const TRUST_NOTES = [
  "Cancel anytime",
  "Annual billing available",
  "Free tier — no card required",
];

export function PricingSection() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const isAnnual = billing === "annual";

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="py-24 px-6 bg-gray-50 dark:bg-gray-900/30"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400 mb-3">
            Pricing
          </p>
          <h2
            id="pricing-heading"
            className="text-3xl font-bold text-gray-900 dark:text-white mb-3"
          >
            Simple, transparent pricing
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Choose the plan that&apos;s right for you
          </p>
        </div>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-4 mb-14">
          <span
            className={`text-sm font-medium transition-colors ${
              !isAnnual
                ? "text-gray-900 dark:text-white"
                : "text-gray-400 dark:text-gray-500"
            }`}
          >
            Monthly
          </span>

          <button
            role="switch"
            aria-checked={isAnnual}
            aria-label="Toggle annual billing"
            onClick={() => setBilling(isAnnual ? "monthly" : "annual")}
            className={`relative w-12 h-6 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              isAnnual ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-700"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                isAnnual ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>

          <div className="flex items-center gap-2">
            <span
              className={`text-sm font-medium transition-colors ${
                isAnnual
                  ? "text-gray-900 dark:text-white"
                  : "text-gray-400 dark:text-gray-500"
              }`}
            >
              Annually
            </span>
            <span className="text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              Save 20%
            </span>
          </div>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {TIERS.map((tier) => {
            const price = isAnnual ? tier.annual : tier.monthly;
            const originalMonthly = tier.monthly;

            return (
              <div
                key={tier.name}
                className={`relative rounded-2xl flex flex-col transition-all ${
                  tier.highlight
                    ? "bg-gradient-to-b from-blue-600 to-blue-700 border border-blue-500 shadow-2xl shadow-blue-600/30 md:-mt-4 md:pb-4"
                    : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm"
                }`}
              >
                {/* Most Popular badge */}
                {tier.highlight && (
                  <div className="absolute -top-4 inset-x-0 flex justify-center">
                    <span className="bg-amber-400 text-amber-950 text-xs font-bold px-4 py-1.5 rounded-full shadow-md">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="p-7 flex flex-col flex-1">
                  {/* Icon + name */}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                      tier.highlight
                        ? "bg-white/20 text-white"
                        : "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    {tier.icon}
                  </div>

                  <h3
                    className={`text-xl font-bold mb-1 ${
                      tier.highlight ? "text-white" : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {tier.name}
                  </h3>
                  <p
                    className={`text-sm mb-6 leading-relaxed ${
                      tier.highlight ? "text-blue-100" : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {tier.tagline}
                  </p>

                  {/* Price */}
                  <div className="mb-7">
                    <div className="flex items-end gap-1">
                      <span
                        className={`text-sm font-semibold self-start mt-2 ${
                          tier.highlight ? "text-blue-200" : "text-gray-400 dark:text-gray-500"
                        }`}
                      >
                        $
                      </span>
                      <span
                        className={`text-5xl font-bold tabular-nums leading-none ${
                          tier.highlight ? "text-white" : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {price}
                      </span>
                      {tier.period && (
                        <span
                          className={`text-sm mb-1 ${
                            tier.highlight
                              ? "text-blue-200"
                              : "text-gray-400 dark:text-gray-500"
                          }`}
                        >
                          {tier.period}
                        </span>
                      )}
                    </div>
                    {/* Annual billing note */}
                    {isAnnual && tier.annual > 0 && (
                      <p
                        className={`text-xs mt-1.5 ${
                          tier.highlight ? "text-blue-200" : "text-gray-400 dark:text-gray-500"
                        }`}
                      >
                        Billed annually ·{" "}
                        <span
                          className={`line-through ${
                            tier.highlight ? "text-blue-300" : "text-gray-400"
                          }`}
                        >
                          ${originalMonthly}
                          {tier.period}
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Feature list */}
                  <ul
                    aria-label={`${tier.name} plan features`}
                    className="space-y-2.5 mb-8 flex-1"
                  >
                    {tier.features.map((f) => (
                      <li
                        key={f}
                        className={`flex items-start gap-2.5 text-sm ${
                          tier.highlight ? "text-blue-50" : "text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            tier.highlight ? "text-blue-200" : "text-blue-600 dark:text-blue-400"
                          }`}
                          aria-hidden="true"
                        >
                          <circle
                            cx="8"
                            cy="8"
                            r="7"
                            className={
                              tier.highlight
                                ? "fill-white/20"
                                : "fill-blue-100 dark:fill-blue-950/60"
                            }
                          />
                          <polyline
                            points="5,8.5 7,10.5 11,6"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <Link
                    href={tier.href}
                    className={`block text-center py-3 rounded-xl font-semibold text-sm transition-all ${
                      tier.highlight
                        ? "bg-white text-blue-600 hover:bg-blue-50 shadow-sm hover:shadow"
                        : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    {tier.cta}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom trust row */}
        <div className="mt-10 grid grid-cols-3 divide-x divide-gray-100 dark:divide-gray-800 border-t border-gray-100 dark:border-gray-800">
          {TRUST_NOTES.map((note) => (
            <p
              key={note}
              className="text-center text-xs text-gray-400 dark:text-gray-600 py-4"
            >
              {note}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
