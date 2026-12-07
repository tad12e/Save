"use client";

import React from "react";
import { APP_ROUTES } from "../lib/routes";
import { EdgeLogo, NotionLogo, GoogleSheetsLogo } from "./BrandLogos";

export default function PlatformShowcase() {
  return (
    <section id="platforms" className="py-24 border-b border-surface-container-high bg-surface-container-low/30 relative overflow-hidden">
      {/* Soft Ambient Warm Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[340px] bg-gradient-to-tr from-sky-100/50 via-purple-100/40 to-emerald-100/40 blur-3xl rounded-full pointer-events-none -z-0" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-geist text-[11px] uppercase tracking-widest text-emerald-800 font-semibold">
              WEB + BROWSER ECOSYSTEM
            </span>
          </div>

          <h2 className="font-geist text-3xl sm:text-4xl lg:text-5xl font-semibold text-on-surface tracking-tight">
            One focused vault.
            <br />
            Web and browser access.
          </h2>

          <p className="font-inter text-sm md:text-base text-on-surface-variant max-w-2xl leading-relaxed">
            Use the Yazem web vault, with browser extensions for Microsoft Edge and Firefox planned for the initial browser launch.
          </p>
        </div>

        {/* 3-Card Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ============================================================ */}
          {/* CARD 1: BROWSER EXTENSION                                   */}
          {/* ============================================================ */}
          <div className="rounded-[28px] bg-white border border-surface-container-high p-7 flex flex-col justify-between shadow-xs hover:border-zinc-300 transition-all group">
            <div className="space-y-6">
              {/* Card Header & Badges */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-surface-container-low border border-zinc-200">
                      <EdgeLogo size={20} />
                  </div>
                  <span className="text-xs font-medium text-zinc-700">Edge + Firefox</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-code text-[11px] font-semibold">
                  Planned
                </span>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-outline font-geist font-semibold block mb-1">
                  Browser Extensions — Planned
                </span>
                <h3 className="font-geist text-2xl font-semibold text-on-surface mb-2">
                  1-Click Universal Clipper
                </h3>
                <p className="font-inter text-xs text-on-surface-variant leading-relaxed">
                  Edge and Firefox are the planned launch targets. Availability will follow release and store approval.
                </p>
              </div>

              {/* Visual Mockup: Extension Popup */}
              <div className="rounded-2xl bg-surface-container-low/70 border border-zinc-200 p-4 font-code text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-zinc-900 font-geist font-bold">Yazem Extension</span>
                  </div>
                  <kbd className="px-2 py-0.5 rounded bg-white border border-zinc-300 text-[10px] text-zinc-600 shadow-2xs">
                    Shortcut TBD
                  </kbd>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between text-zinc-600">
                    <span>Detected Intent</span>
                    <span className="text-emerald-700 font-semibold uppercase">Preview</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Deadline</span>
                    <span className="text-amber-700 font-medium">Not connected</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Target Route</span>
                    <span className="text-zinc-900 font-medium">Choose after sign-in</span>
                  </div>
                </div>
              </div>

              {/* Bullet Features */}
              <ul className="space-y-2 text-xs font-inter text-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">check</span>
                  <span>Browser shortcut and context menu capture (planned)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">check</span>
                  <span>Yazem account required to save clips</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">check</span>
                  <span>Microsoft Edge and Firefox are planned launch targets</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-surface-container-high text-center text-xs font-medium text-amber-800">
              Edge and Firefox availability is planned for launch.
            </div>
          </div>

          {/* ============================================================ */}
          {/* CARD 2: WEB VAULT (app.save.io)                              */}
          {/* ============================================================ */}
          <div className="rounded-[28px] bg-white border border-surface-container-high p-7 flex flex-col justify-between shadow-xs hover:border-zinc-300 transition-all group">
            <div className="space-y-6">
              {/* Card Header & Badges */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center text-xs font-bold font-geist">
                    Y.
                  </div>
                  <span className="font-geist text-xs font-semibold text-zinc-900">
                    Yazem Web Vault
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 font-code text-[11px] font-semibold">
                  Desktop Web
                </span>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-outline font-geist font-semibold block mb-1">
                  Desktop Command Center
                </span>
                <h3 className="font-geist text-2xl font-semibold text-on-surface mb-2">
                  The Knowledge Vault
                </h3>
                <p className="font-inter text-xs text-on-surface-variant leading-relaxed">
                  Save and organize clips in one searchable vault. Connected-service exports depend on supported providers and account setup.
                </p>
              </div>

              {/* Visual Mockup: Web App Dashboard */}
              <div className="rounded-2xl bg-surface-container-low/70 border border-zinc-200 p-4 font-code text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                  <span className="text-zinc-500 text-[11px]">Vault Search & Filter</span>
                  <span className="text-emerald-700 font-semibold text-[11px]">Search preview</span>
                </div>

                <div className="space-y-2">
                  <div className="p-2 rounded-lg bg-white border border-zinc-200/80 flex items-center justify-between text-[11px]">
                    <span className="text-zinc-800 font-medium truncate font-geist">
                      Staff Product Designer — Systems
                    </span>
                    <span className="text-emerald-700 font-semibold shrink-0">apply</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-zinc-200/80 flex items-center justify-between text-[11px]">
                    <span className="text-zinc-800 font-medium truncate font-geist">
                      Scaling Laws for Neural Action Planners
                    </span>
                    <span className="text-indigo-700 font-semibold shrink-0">learn</span>
                  </div>
                </div>
              </div>

              {/* Bullet Features */}
              <ul className="space-y-2 text-xs font-inter text-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">check</span>
                  <span>Search and filter saved clips</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">check</span>
                  <span>Review saved links and source details</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">check</span>
                  <span>Connected exports depend on provider setup</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-surface-container-high">
              <a
                href={APP_ROUTES.signIn}
                className="w-full h-10 rounded-xl bg-surface-container-low border border-zinc-200 text-on-surface font-geist text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-white hover:border-zinc-300 transition-colors shadow-2xs"
              >
                <span>Launch Web Vault</span>
                <span className="material-symbols-outlined text-[16px]">north_east</span>
              </a>
            </div>
          </div>

          {/* ============================================================ */}
          {/* CARD 3: MOBILE APP (FLUTTER IOS & ANDROID)                   */}
          {/* ============================================================ */}
          <div className="rounded-[28px] bg-white border border-surface-container-high p-7 flex flex-col justify-between shadow-xs hover:border-zinc-300 transition-all group">
            <div className="space-y-6">
              {/* Card Header & Badges */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-700">iOS + Android</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-800 font-code text-[11px] font-semibold">
                  Coming later
                </span>
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-wider text-outline font-geist font-semibold block mb-1">
                  Mobile Apps
                </span>
                <h3 className="font-geist text-2xl font-semibold text-on-surface mb-2">
                  Coming later
                </h3>
                <p className="font-inter text-xs text-on-surface-variant leading-relaxed">
                  Mobile apps are not part of the initial browser launch and are not available yet.
                </p>
              </div>

              {/* Visual Mockup: Phone Share Sheet */}
              <div className="rounded-2xl bg-surface-container-low/70 border border-zinc-200 p-4 font-code text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-slate-500">
                      info
                    </span>
                    <span className="text-zinc-900 font-geist font-bold">Mobile support status</span>
                  </div>
                  <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    Not available
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white border border-zinc-200/80 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-geist">
                    <span className="font-semibold text-zinc-900">No mobile app is available</span>
                    <span className="text-amber-600 font-code font-bold">Coming later</span>
                  </div>
                  <p className="text-[10px] text-zinc-500 font-inter truncate">
                    Mobile release planned after browser launch
                  </p>
                </div>
              </div>

              {/* Bullet Features */}
              <ul className="space-y-2 text-xs font-inter text-on-surface-variant">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-slate-500">info</span>
                  <span>Mobile support is not part of the initial launch</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-slate-500">info</span>
                  <span>Mobile apps are planned for a later release</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-slate-500">info</span>
                  <span>No mobile app is available at this time</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-surface-container-high flex gap-2">
              <span className="flex-1 h-10 rounded-xl bg-surface-container-low border border-zinc-200 text-slate-500 font-geist text-xs font-medium inline-flex items-center justify-center">
                Coming later
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

