import { Activity, ActivitySheet } from "../components/Activity";
import { Header } from "../components/Header";
import { LightsSection } from "../components/lights/LightsSection";
import { MotionSensors } from "../components/MotionSensors";
import { OutsideNow } from "../components/OutsideNow";
import { Routines } from "../components/Routines";
import { UpNext } from "../components/UpNext";

export function DashboardPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 pb-24 sm:space-y-8 sm:px-8 sm:py-12">
      <Header />

      <div className="grid gap-6 lg:grid-cols-[1.8fr_1fr]">
        <OutsideNow />
        <UpNext />
      </div>

      <LightsSection room="Living room" />

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Routines />
        <MotionSensors />
      </div>

      <Activity />
      <ActivitySheet />
    </main>
  );
}
