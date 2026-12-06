// The new-routine form's data, and how it maps to the routines table.

export type TriggerType = "sun" | "time";
export type SunEvent = "sunrise" | "sunset";

export type RoutineForm = {
  name: string;
  lightId: number | null;
  enabled: boolean;

  // Trigger
  triggerType: TriggerType;
  sunEvent: SunEvent; // when triggerType = "sun"
  offsetMinutes: number; // -30 = 30 min before, 15 = 15 min after
  startTime: string; // "HH:MM": the trigger time for "time", the window start for "sun"

  // Conditions ("" = no condition)
  maxSunElevation: string; // degrees, as typed
  endTime: string; // "HH:MM", window end (may be past midnight)
  days: number; // bitmask, Sun=1 Mon=2 Tue=4 Wed=8 Thu=16 Fri=32 Sat=64

  // Action
  actionOn: boolean;
  brightness: number; // 1-100
  kelvin: number; // 2000-6500
  transitionMinutes: number;
};

export const DAYS = [
  { label: "Sun", bit: 1 },
  { label: "Mon", bit: 2 },
  { label: "Tue", bit: 4 },
  { label: "Wed", bit: 8 },
  { label: "Thu", bit: 16 },
  { label: "Fri", bit: 32 },
  { label: "Sat", bit: 64 },
];
export const ALL_DAYS = 127;
export const WEEKDAYS = 62;
export const WEEKENDS = 65;

export const emptyRoutine: RoutineForm = {
  name: "",
  lightId: null,
  enabled: true,
  triggerType: "sun",
  sunEvent: "sunset",
  offsetMinutes: 0,
  startTime: "",
  maxSunElevation: "",
  endTime: "",
  days: ALL_DAYS,
  actionOn: true,
  brightness: 70,
  kelvin: 2700,
  transitionMinutes: 0,
};

// What's still missing before the routine could be saved (mirrors the table's rules)
export function validate(form: RoutineForm): string[] {
  const problems: string[] = [];
  if (!form.name.trim()) problems.push("Give the routine a name");
  if (form.lightId === null) problems.push("Pick a light");
  if (form.triggerType === "time" && !form.startTime) problems.push("Pick a time for the trigger");
  if (form.days === 0) problems.push("Pick at least one day");
  return problems;
}

// The body the future POST /api/routines will receive (field names match the Prisma model)
export function toPayload(form: RoutineForm) {
  const isSun = form.triggerType === "sun";
  return {
    name: form.name.trim(),
    enabled: form.enabled,
    lightId: form.lightId,
    triggerType: form.triggerType,
    sunEvent: isSun ? form.sunEvent : null,
    offsetMinutes: isSun ? form.offsetMinutes : 0,
    maxSunElevation: form.maxSunElevation === "" ? null : Number(form.maxSunElevation),
    startTime: form.startTime || null,
    endTime: form.endTime || null,
    days: form.days,
    actionOn: form.actionOn,
    brightness: form.actionOn ? form.brightness : null,
    kelvin: form.actionOn ? form.kelvin : null,
    transitionMinutes: form.transitionMinutes,
  };
}

const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

function describeDays(days: number) {
  if (days === ALL_DAYS) return "Every day";
  if (days === WEEKDAYS) return "Weekdays";
  if (days === WEEKENDS) return "Weekends";
  if (days === 0) return "No days";
  return DAYS.filter((d) => days & d.bit)
    .map((d) => d.label)
    .join(", ");
}

// Short chips for the preview, in the same style as the dashboard's Routines card
export function summarize(form: RoutineForm): string[] {
  const chips: string[] = [];

  if (form.triggerType === "sun") {
    const off = form.offsetMinutes;
    chips.push(
      off === 0
        ? `At ${form.sunEvent}`
        : `${Math.abs(off)} min ${off < 0 ? "before" : "after"} ${form.sunEvent}`,
    );
  } else if (form.startTime) {
    chips.push(`At ${formatTime(form.startTime)}`);
  }

  if (form.maxSunElevation !== "") chips.push(`Sun below ${form.maxSunElevation}°`);
  if (form.triggerType === "sun" && form.startTime && form.endTime) {
    chips.push(`${formatTime(form.startTime)} – ${formatTime(form.endTime)}`);
  } else if (form.endTime) {
    chips.push(`Until ${formatTime(form.endTime)}`);
  }
  chips.push(describeDays(form.days));

  if (form.actionOn) {
    chips.push(`${form.brightness}% · ${form.kelvin}K`);
  } else {
    chips.push("Turn off");
  }
  if (form.transitionMinutes > 0) chips.push(`Fade over ${form.transitionMinutes} min`);

  return chips;
}

// A saved routine (from the API) in the form's shape, so summarize() can describe it
export function fromApi(r: {
  name: string;
  lightId: number;
  enabled: boolean;
  triggerType: TriggerType;
  sunEvent: SunEvent | null;
  offsetMinutes: number;
  startTime: string | null;
  maxSunElevation: number | null;
  endTime: string | null;
  days: number;
  actionOn: boolean;
  brightness: number | null;
  kelvin: number | null;
  transitionMinutes: number;
}): RoutineForm {
  return {
    name: r.name,
    lightId: r.lightId,
    enabled: r.enabled,
    triggerType: r.triggerType,
    sunEvent: r.sunEvent ?? "sunset",
    offsetMinutes: r.offsetMinutes,
    startTime: r.startTime ?? "",
    maxSunElevation: r.maxSunElevation === null ? "" : String(r.maxSunElevation),
    endTime: r.endTime ?? "",
    days: r.days,
    actionOn: r.actionOn,
    brightness: r.brightness ?? 100,
    kelvin: r.kelvin ?? 2700,
    transitionMinutes: r.transitionMinutes,
  };
}
