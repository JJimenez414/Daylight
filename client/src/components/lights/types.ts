// What a light card needs to render. Later this comes from the API
// (name from the database, on/brightness/kelvin live from the bridge).
export type LightView = {
  id: number;
  name: string;
  status: string; // e.g. "On by Hallway motion · Evening warm-up"
  on: boolean;
  brightness: number; // 0-100
  kelvin: number; // 2000-6500
  effect: string; // e.g. "none"
};
