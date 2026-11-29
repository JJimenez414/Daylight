export function UpNext() {
  return (
    <section className="flex flex-col rounded-2xl bg-night p-6 text-white sm:p-8">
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
    </section>
  );
}
