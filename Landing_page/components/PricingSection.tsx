export default function PricingSection() {
  return (
    <section id="pricing" className="py-24 md:py-32 border-b border-surface-container-high bg-surface relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-emerald-100/40 via-sky-100/30 to-purple-100/30 blur-3xl rounded-full pointer-events-none -z-0" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="font-geist text-[11px] uppercase tracking-widest text-emerald-800 font-semibold">
              PLAN DETAILS PENDING
            </span>
          </div>

          <h2 className="font-geist text-3xl sm:text-4xl lg:text-5xl font-semibold text-on-surface tracking-tight">
            Pricing details are being finalized.
          </h2>

          <p className="font-inter text-sm md:text-base text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            We’ll publish confirmed prices, plan limits, trials, and included features here before launch. No unconfirmed plan or feature is being presented as available.
          </p>
        </div>

        <div className="max-w-3xl mx-auto mt-10 rounded-[28px] bg-white border border-surface-container-high p-8 sm:p-10 shadow-xs">
          <div className="flex items-start gap-4">
            <span className="w-10 h-10 rounded-xl bg-surface-container-low border border-zinc-200 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px] text-primary">info</span>
            </span>
            <div className="space-y-2">
              <h3 className="font-geist text-lg font-semibold text-on-surface">Browser extensions</h3>
              <p className="font-inter text-sm text-on-surface-variant leading-relaxed">
                Microsoft Edge and Firefox extensions are planned, but neither is available yet. We’ll update this page when release availability and plan details are confirmed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
