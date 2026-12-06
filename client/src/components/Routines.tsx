import { useEffect, useState } from "react";
import { Link } from "react-router";
import { errorMessages, routinesApi, type ApiRoutine } from "../lib/api";
import { fromApi, summarize } from "./routines/routineForm";
import { Card } from "./ui/Card";
import { Chip } from "./ui/Chip";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { Toggle } from "./ui/Toggle";

export function Routines() {
  const [routines, setRoutines] = useState<ApiRoutine[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});

  // The routine waiting for "are you sure?", and the state of that delete
  const [toDelete, setToDelete] = useState<ApiRoutine | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    routinesApi
      .list()
      .then(setRoutines)
      .catch(() => setLoadError(true));
  }, []);

  function updateRoutine(id: number, change: Partial<ApiRoutine>) {
    setRoutines((current) => current?.map((r) => (r.id === id ? { ...r, ...change } : r)) ?? null);
  }

  // Flip the switch right away; put it back if the server says no
  async function handleToggle(routine: ApiRoutine, enabled: boolean) {
    updateRoutine(routine.id, { enabled });
    setRowErrors((e) => ({ ...e, [routine.id]: "" }));
    try {
      await routinesApi.setEnabled(routine.id, enabled);
    } catch (err) {
      updateRoutine(routine.id, { enabled: routine.enabled });
      setRowErrors((e) => ({ ...e, [routine.id]: errorMessages(err)[0] }));
    }
  }

  function askToDelete(routine: ApiRoutine) {
    setDeleteError("");
    setToDelete(routine);
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await routinesApi.remove(toDelete.id);
      setRoutines((current) => current?.filter((r) => r.id !== toDelete.id) ?? null);
      setToDelete(null);
    } catch (err) {
      setDeleteError(errorMessages(err)[0]);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between gap-4 border-b border-line pb-6">
        <h2 className="font-display text-2xl font-semibold">Routines</h2>
        <Link to="/routines/new" className="rounded-xl border border-line px-6 py-3 font-medium hover:bg-muted">
          + New routine
        </Link>
      </div>

      {loadError && <p className="pt-6 text-ink-soft">Couldn't load routines. Is the server running?</p>}
      {!loadError && (routines === null || routines.length === 0) && <p className="pt-6 text-ink-soft">–</p>}

      {routines && routines.length > 0 && (
        <ul className="divide-y divide-line">
          {routines.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-6 py-6 last:pb-0">
              <div className={`min-w-0 ${r.enabled ? "" : "opacity-60"}`}>
                <p>
                  <span className="text-xl font-semibold">{r.name}</span>
                  <span className="ml-2.5 text-ink-soft">{r.light?.name}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {summarize(fromApi(r)).map((c) => (
                    <Chip key={c} variant="outline">
                      {c}
                    </Chip>
                  ))}
                </div>
                <div className="mt-3 flex gap-4 text-sm">
                  <Link to={`/routines/${r.id}/edit`} className="font-medium text-accent-ink hover:underline">
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => askToDelete(r)}
                    className="font-medium text-red-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
                {rowErrors[r.id] && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    {rowErrors[r.id]}
                  </p>
                )}
              </div>
              <Toggle
                checked={r.enabled}
                label={`${r.name} ${r.enabled ? "enabled" : "disabled"}`}
                onChange={(enabled) => handleToggle(r, enabled)}
              />
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this routine?"
        confirmLabel="Delete routine"
        busy={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        <p>
          <span className="font-medium text-ink">{toDelete?.name}</span> will stop running and be removed. This can't
          be undone.
        </p>
      </ConfirmDialog>
    </Card>
  );
}
