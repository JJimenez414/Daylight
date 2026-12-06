import { Route, Routes } from "react-router";
import { DashboardPage } from "./pages/DashboardPage";
import { RoutineEditorPage } from "./pages/RoutineEditorPage";

// Each URL maps to one page
export function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/routines/new" element={<RoutineEditorPage />} />
      <Route path="/routines/:id/edit" element={<RoutineEditorPage />} />
    </Routes>
  );
}
