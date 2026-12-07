import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  ALL_DAYS,
  DAYS,
  WEEKDAYS,
  WEEKENDS,
  emptyRoutine,
  fromApi,
  summarize,
  toPayload,
  validate,
  type RoutineForm,
} from "../components/routines/routineForm";
import { Chip } from "../components/ui/Chip";
import { Field, inputClass } from "../components/ui/Field";
import { Segmented } from "../components/ui/Segmented";
import { Toggle } from "../components/ui/Toggle";
import { errorMessages, lightsApi, routinesApi, type ApiLight } from "../lib/api";

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {hint && <p className="mt-1 text-ink-soft">{hint}</p>}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}

// One page for both "new routine" (/routines/new) and "edit routine" (/routines/:id/edit)
export function RoutineEditorPage() {
  const { id } = useParams();
  const editingId = id ? Number(id) : null;

  const [form, setForm] = useState<RoutineForm>(emptyRoutine);
  // When editing: wait for the routine to load before showing the form
  const [loaded, setLoaded] = useState(editingId === null);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [lights, setLights] = useState<ApiLight[] | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const navigate = useNavigate();

  // Real lights for the "Light" dropdown
  useEffect(() => {
    lightsApi
      .list()
      .then(setLights)
      .catch(() => setLights([]));
  }, []);

  // Editing: fill the form with the saved routine
  useEffect(() => {
    if (editingId === null) return;
    routinesApi
      .get(editingId)
      .then((routine) => {
        setForm(fromApi(routine));
        setLoaded(true);
      })
      .catch((err) => setLoadErrors(errorMessages(err)));
  }, [editingId]);

  // Update one or more fields of the form
  const set = (change: Partial<RoutineForm>) => setForm((f) => ({ ...f, ...change }));

  const problems = validate(form);
  const isSun = form.triggerType === "sun";
  const offsetDirection =
    form.offsetMinutes < 0 ? "before" : form.offsetMinutes > 0 ? "after" : "at";

  function setOffset(
    direction: "before" | "at" | "after",
    minutes = Math.abs(form.offsetMinutes) || 30,
  ) {
    set({ offsetMinutes: direction === "at" ? 0 : direction === "before" ? -minutes : minutes });
  }

  function toggleDay(bit: number) {
    set({ days: form.days ^ bit }); // XOR flips that one day on/off
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setServerErrors([]);
    if (problems.length > 0) return; // the list of problems is shown under the preview

    setSaving(true);
    try {
      if (editingId === null) {
        await routinesApi.create(toPayload(form));
      } else {
        await routinesApi.update(editingId, toPayload(form));
      }
      navigate("/"); // back to the dashboard, where the routine is listed
    } catch (err) {
      setServerErrors(errorMessages(err));
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
      <Link to="/" className="text-ink-soft hover:text-ink">
        ← Dashboard
      </Link>
      <h1 className="mt-3 font-display text-4xl font-bold">
        {editingId === null ? "New routine" : "Edit routine"}
      </h1>
      <p className="mt-2 text-ink-soft">
        A trigger, optional conditions, and what to do with one light.
      </p>

      {loadErrors.length > 0 && (
        <p role="alert" className="mt-8 rounded-2xl border border-line bg-card p-6 text-red-700">
          Couldn't load this routine: {loadErrors.join("; ")}
        </p>
      )}
      {!loaded && loadErrors.length === 0 && <p className="mt-8 text-ink-soft">Loading routine…</p>}

      {loaded && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_22rem]"
        >
          <div className="space-y-6">
            <Section title="Basics">
              <Field label="Name" htmlFor="name">
                <input
                  id="name"
                  className={`${inputClass} w-full`}
                  placeholder="e.g. Evening warm-up"
                  value={form.name}
                  onChange={(e) => set({ name: e.target.value })}
                />
              </Field>

              <Field label="Light" htmlFor="light">
                <select
                  id="light"
                  className={`${inputClass} w-full`}
                  value={form.lightId ?? ""}
                  disabled={lights === null}
                  onChange={(e) => set({ lightId: e.target.value ? Number(e.target.value) : null })}
                >
                  <option value="">{lights === null ? "Loading lights…" : "Choose a light"}</option>
                  {lights?.map((l) => (
                    <option key={l.id} value={l.id} disabled={!l.active}>
                      {l.name}
                      {!l.active && " (inactive)"}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">Enabled</p>
                  <p className="text-sm text-ink-soft">Turn off to save it without running it</p>
                </div>
                <Toggle
                  checked={form.enabled}
                  label="Enabled"
                  onChange={(enabled) => set({ enabled })}
                />
              </div>
            </Section>

            <Section title="Trigger" hint="When the routine starts.">
              <Segmented
                label="Trigger type"
                value={form.triggerType}
                options={[
                  { value: "sun", label: "Sunrise / sunset" },
                  { value: "time", label: "Time of day" },
                ]}
                onChange={(triggerType) => set({ triggerType })}
              />

              {isSun ? (
                <>
                  <Field label="Sun event">
                    <Segmented
                      label="Sun event"
                      value={form.sunEvent}
                      options={[
                        { value: "sunrise", label: "Sunrise" },
                        { value: "sunset", label: "Sunset" },
                      ]}
                      onChange={(sunEvent) => set({ sunEvent })}
                    />
                  </Field>

                  <Field
                    label="Offset"
                    hint="Run exactly at the event, or some minutes before or after it."
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <Segmented
                        label="Offset direction"
                        value={offsetDirection}
                        options={[
                          { value: "before", label: "Before" },
                          { value: "at", label: "At" },
                          { value: "after", label: "After" },
                        ]}
                        onChange={(d) => setOffset(d)}
                      />
                      {offsetDirection !== "at" && (
                        <label className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={240}
                            aria-label="Offset minutes"
                            className={`${inputClass} w-24`}
                            value={Math.abs(form.offsetMinutes)}
                            onChange={(e) =>
                              setOffset(offsetDirection, Math.max(1, Number(e.target.value) || 1))
                            }
                          />
                          <span className="text-ink-soft">min</span>
                        </label>
                      )}
                    </div>
                  </Field>
                </>
              ) : (
                <Field label="At" htmlFor="startTime">
                  <input
                    id="startTime"
                    type="time"
                    className={`${inputClass} w-44`}
                    value={form.startTime}
                    onChange={(e) => set({ startTime: e.target.value })}
                  />
                </Field>
              )}
            </Section>

            <Section title="Conditions" hint="Optional. Leave a field empty for no condition.">
              <Field
                label="Only when the sun is below"
                hint="e.g. 6° means only once it's getting dark"
                htmlFor="maxElevation"
              >
                <div className="flex items-center gap-2">
                  <input
                    id="maxElevation"
                    type="number"
                    step="0.5"
                    min={-90}
                    max={90}
                    placeholder="Any"
                    className={`${inputClass} w-28`}
                    value={form.maxSunElevation}
                    onChange={(e) => set({ maxSunElevation: e.target.value })}
                  />
                  <span className="text-ink-soft">degrees</span>
                </div>
              </Field>

              {isSun ? (
                <Field
                  label="Only between"
                  hint="The end can be after midnight, e.g. 3:30 PM – 1:00 AM."
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="time"
                      aria-label="Window start"
                      className={`${inputClass} w-44`}
                      value={form.startTime}
                      onChange={(e) => set({ startTime: e.target.value })}
                    />
                    <span className="text-ink-soft">and</span>
                    <input
                      type="time"
                      aria-label="Window end"
                      className={`${inputClass} w-44`}
                      value={form.endTime}
                      onChange={(e) => set({ endTime: e.target.value })}
                    />
                  </div>
                </Field>
              ) : (
                <Field label="Until" hint="Optional end of the window." htmlFor="endTime">
                  <input
                    id="endTime"
                    type="time"
                    className={`${inputClass} w-44`}
                    value={form.endTime}
                    onChange={(e) => set({ endTime: e.target.value })}
                  />
                </Field>
              )}

              <Field label="Days">
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d) => {
                    const on = (form.days & d.bit) !== 0;
                    return (
                      <button
                        key={d.label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleDay(d.bit)}
                        className={`w-14 rounded-full border py-2 text-sm font-medium transition-colors ${
                          on
                            ? "border-accent bg-accent text-white"
                            : "border-line bg-card text-ink-soft hover:bg-muted"
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  {[
                    { label: "Every day", days: ALL_DAYS },
                    { label: "Weekdays", days: WEEKDAYS },
                    { label: "Weekends", days: WEEKENDS },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => set({ days: p.days })}
                      className="text-accent-ink underline-offset-4 hover:underline"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </Field>
            </Section>

            <Section title="Action" hint="What happens to the light.">
              <Segmented
                label="Action"
                value={form.actionOn ? "on" : "off"}
                options={[
                  { value: "on", label: "Turn on" },
                  { value: "off", label: "Turn off" },
                ]}
                onChange={(v) => set({ actionOn: v === "on" })}
              />

              {form.actionOn && (
                <>
                  <Field label="Brightness">
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min={1}
                        max={100}
                        aria-label="Brightness"
                        className="brightness-slider w-full"
                        style={{ "--fill": `${form.brightness}%` } as React.CSSProperties}
                        value={form.brightness}
                        onChange={(e) => set({ brightness: Number(e.target.value) })}
                      />
                      <span className="w-14 text-right tabular-nums">{form.brightness}%</span>
                    </div>
                  </Field>

                  <Field
                    label="Color temperature"
                    hint="Lower is warmer (candle-like), higher is cooler (daylight)."
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min={2000}
                        max={6500}
                        step={100}
                        aria-label="Color temperature"
                        className="brightness-slider w-full"
                        style={{
                          background: "linear-gradient(to right, #f5a55a, #fde7c4, #e8f0fb)",
                        }}
                        value={form.kelvin}
                        onChange={(e) => set({ kelvin: Number(e.target.value) })}
                      />
                      <span className="w-16 text-right tabular-nums">{form.kelvin}K</span>
                    </div>
                  </Field>
                </>
              )}

              <Field
                label="Fade"
                hint="0 switches instantly; e.g. 30 gives a slow wake-up ramp."
                htmlFor="transition"
              >
                <div className="flex items-center gap-2">
                  <input
                    id="transition"
                    type="number"
                    min={0}
                    max={120}
                    className={`${inputClass} w-24`}
                    value={form.transitionMinutes}
                    onChange={(e) =>
                      set({ transitionMinutes: Math.max(0, Number(e.target.value) || 0) })
                    }
                  />
                  <span className="text-ink-soft">min</span>
                </div>
              </Field>
            </Section>
          </div>

          {/* Live preview + save, sticky beside the form on wide screens */}
          <aside className="space-y-4 lg:sticky lg:top-8">
            <section className="rounded-2xl border border-line bg-card p-6">
              <h2 className="font-display text-xl font-semibold">Preview</h2>
              <p className="mt-4">
                <span className="text-lg font-semibold">
                  {form.name.trim() || "Untitled routine"}
                </span>
                <span className="ml-2 text-ink-soft">
                  {lights?.find((l) => l.id === form.lightId)?.name ?? "No light"}
                </span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {summarize(form).map((c) => (
                  <Chip key={c} variant="outline">
                    {c}
                  </Chip>
                ))}
              </div>
              {!form.enabled && <p className="mt-3 text-sm text-ink-soft">Saved as disabled</p>}

              {submitted && problems.length > 0 && (
                <ul role="alert" className="mt-5 list-inside list-disc text-sm text-red-700">
                  {problems.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
              {serverErrors.length > 0 && (
                <div role="alert" className="mt-5 text-sm text-red-700">
                  <p className="font-medium">Couldn't save the routine:</p>
                  <ul className="mt-1 list-inside list-disc">
                    {serverErrors.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <Link
                  to="/"
                  className="flex-1 rounded-xl border border-line px-4 py-3 text-center font-medium hover:bg-muted"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-night px-4 py-3 font-medium text-white hover:bg-black disabled:opacity-60"
                >
                  {saving ? "Saving…" : editingId === null ? "Save routine" : "Save changes"}
                </button>
              </div>
            </section>
          </aside>
        </form>
      )}
    </main>
  );
}
