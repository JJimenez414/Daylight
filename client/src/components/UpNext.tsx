export function UpNext() {
  return (
    <section className="rounded-2xl bg-night p-5 text-white sm:flex sm:flex-col sm:p-8">
      {/* Phones: one compact strip with Skip on the right */}
      <div className="flex items-center justify-between gap-4 sm:hidden">
        <div className="min-w-0">
          <p className="text-sm text-white/70">Up next · –</p>
          <h2 className="mt-1 truncate font-display text-xl font-semibold">–</h2>
          <p className="mt-1 text-white/85">–</p>
        </div>
        <button className="shrink-0 rounded-xl border border-night-line px-5 py-3 font-medium hover:bg-white/5">
          Skip
        </button>
      </div>

      {/* Wider screens: the full card */}
      <div className="hidden sm:contents">
        <h2 className="font-display text-2xl font-semibold">Up next</h2>
        <p className="mt-5 text-white/70">–</p>
        <h3 className="mt-2 font-display text-3xl font-semibold">–</h3>

        <div className="mt-6 border-t border-night-line pt-6 lg:mb-8">
          <p className="text-white/70">–</p>
          <p className="mt-2 text-xl font-semibold">–</p>
        </div>

        <button className="mt-8 rounded-xl border border-night-line px-6 py-3.5 font-medium hover:bg-white/5 lg:mt-auto">
          Skip tonight
        </button>
      </div>
    </section>
  );
}
