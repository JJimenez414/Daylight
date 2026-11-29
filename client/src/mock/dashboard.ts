// Placeholder data so the dashboard renders before the API exists.
import type { LightView } from "../components/lights/types";

export const mockLights: LightView[] = [
  {
    id: 9,
    name: "Hue color lamp 1",
    status: "On by Hallway motion · Evening warm-up",
    on: true,
    brightness: 70,
    kelvin: 2700,
    effect: "none",
  },
  {
    id: 10,
    name: "Hue color lamp 2",
    status: "Off · turns on with motion after dark",
    on: false,
    brightness: 0,
    kelvin: 2700,
    effect: "none",
  },
];

export const mockHeader = {
  location: "Your city",
  time: "Thursday 4:21 PM",
  bridge: "192.168.1.111",
  activeRoutines: 2,
};

export const mockOutside = {
  verdict: "Dark enough · lights allowed",
  sunrise: "6:29 AM",
  sunset: "4:38 PM",
  dayProgress: 0.88, // 0 = sunrise, 1 = sunset
  stats: [
    { label: "Sun elevation", value: "3.1°" },
    { label: "Cloud cover", value: "78%" },
    { label: "Solar radiation", value: "41 W/m²" },
    { label: "Indoor light", value: "18 lux" },
  ],
  footnote: "Weather from Open-Meteo, updated 6 min ago · Indoor light from the hallway sensor",
};

export const mockUpNext = {
  when: "In 17 min · at sunset",
  title: "Evening warm-up deepens",
  detail: "Living room shifts to 2400K and 60% as the sun drops below 0°.",
  later: { when: "Tomorrow · 5:59 AM", title: "Gentle wake-up" },
};

export const mockRoutines = [
  {
    id: 1,
    name: "Evening warm-up",
    target: "Living room",
    enabled: true,
    chips: ["Sun below 6°", "3:30 PM – 11:30 PM", "70% · 2700K", "Warmer as it gets darker"],
  },
  {
    id: 2,
    name: "Hallway motion",
    target: "Lamp 1",
    enabled: true,
    chips: ["Motion in Hallway", "Only under 40 lux", "Off after 5 min", "Skips if set by hand"],
  },
  {
    id: 3,
    name: "Gentle wake-up",
    target: "Living room",
    enabled: false,
    chips: ["30 min before sunrise", "Weekdays", "Ramp to 100% · 4000K"],
  },
];

export const mockSensors = [
  { id: 1, name: "Hallway", status: "Motion 2 min ago", active: true, detail: "18 lux · 68°F · battery 92%" },
  { id: 2, name: "Kitchen", status: "Clear · 35 min", active: false, detail: "54 lux · 70°F · battery 64%" },
];

export const mockActivity = [
  { time: "4:19 PM", text: "Motion in Hallway → Hue color lamp 1 on at 70%, 2700K" },
  { time: "4:00 PM", text: "Sun dropped below 6° → Evening warm-up started" },
  { time: "3:45 PM", text: "Cloud cover rose to 78% → brightness target raised 10%" },
  { time: "2:12 PM", text: "Hue color lamp 2 changed in the Hue app → automation paused 30 min" },
];
