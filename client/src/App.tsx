import { Activity } from "./components/Activity";
import { Header } from "./components/Header";
import { LightsSection } from "./components/lights/LightsSection";
import { MotionSensors } from "./components/MotionSensors";
import { OutsideNow } from "./components/OutsideNow";
import { Routines } from "./components/Routines";
import { UpNext } from "./components/UpNext";
import { mockLights } from "./mock/dashboard";

export function App() {
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8 sm:py-12">
      <Header />

      <div className="grid gap-6 lg:grid-cols-[1.8fr_1fr]">
        <OutsideNow />
        <UpNext />
      </div>

      <LightsSection room="Living room" lights={mockLights} />

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Routines />
        <MotionSensors />
      </div>

      <Activity />
    </main>
  );
}
