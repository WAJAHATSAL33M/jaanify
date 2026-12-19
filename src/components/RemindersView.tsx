import { useState, type FormEvent } from "react";
import { Bell, Check, Clock, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import type { PersonalReminder } from "../couple/model";

interface RemindersViewProps {
  reminders: PersonalReminder[];
  error: string;
  onCreateReminder: (
    payload: Omit<PersonalReminder, "id" | "author" | "createdAtMs" | "updatedAtMs">
  ) => Promise<void>;
  onUpdateReminder: (
    reminderId: string,
    expectedUpdatedAtMs: number | null,
    changes: Partial<Omit<PersonalReminder, "id" | "author" | "createdAtMs" | "updatedAtMs">>
  ) => Promise<void>;
  onDeleteReminder: (reminderId: string) => Promise<void>;
}

type ReminderFilter = "upcoming" | "completed" | "all";

function toLocalDateTimeInput(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatReminderWhen(ms: number): string {
  return new Date(ms).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function RemindersView({
  reminders,
  error,
  onCreateReminder,
  onUpdateReminder,
  onDeleteReminder,
}: RemindersViewProps) {
  const [filter, setFilter] = useState<ReminderFilter>("upcoming");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PersonalReminder | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [whenInput, setWhenInput] = useState(() => toLocalDateTimeInput(Date.now() + 3600_000));
  const [repeat, setRepeat] = useState<PersonalReminder["repeat"]>("None");
  const [priority, setPriority] = useState<PersonalReminder["priority"]>("Normal");
  const [notify, setNotify] = useState(true);

  function openCreate() {
    setEditing(null);
    setFormError("");
    setTitle("");
    setDescription("");
    setWhenInput(toLocalDateTimeInput(Date.now() + 3600_000));
    setRepeat("None");
    setPriority("Normal");
    setNotify(true);
    setShowForm(true);
  }

  function openEdit(item: PersonalReminder) {
    setEditing(item);
    setFormError("");
    setTitle(item.title);
    setDescription(item.description);
    setWhenInput(toLocalDateTimeInput(item.whenMs));
    setRepeat(item.repeat);
    setPriority(item.priority);
    setNotify(item.notify);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditing(null);
    setFormError("");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (!cleanTitle) {
      setFormError("Enter a reminder title.");
      return;
    }
    if (cleanTitle.length > 120) {
      setFormError("Title must be 120 characters or fewer.");
      return;
    }
    if (cleanDesc.length > 1000) {
      setFormError("Notes must be 1,000 characters or fewer.");
      return;
    }
    const parsedMs = Date.parse(whenInput);
    if (!Number.isFinite(parsedMs)) {
      setFormError("Choose a valid date and time.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      if (editing) {
        await onUpdateReminder(editing.id, editing.updatedAtMs, {
          title: cleanTitle,
          description: cleanDesc,
          whenMs: parsedMs,
          repeat,
          priority,
          notify,
        });
      } else {
        await onCreateReminder({
          title: cleanTitle,
          description: cleanDesc,
          whenMs: parsedMs,
          snoozeUntilMs: null,
          repeat,
          priority,
          notify,
          completed: false,
        });
      }
      closeForm();
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not save reminder.");
    } finally {
      setSaving(false);
    }
  }

  const upcomingCount = reminders.filter((item) => !item.completed).length;
  const completedCount = reminders.filter((item) => item.completed).length;

  const filtered = reminders.filter((item) => {
    if (filter === "upcoming") return !item.completed;
    if (filter === "completed") return item.completed;
    return true;
  });

  return (
    <div className="px-4 sm:px-6 pt-3 pb-6 space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[21px] font-extrabold tracking-tight text-[#1D1520]">
            Private Reminders
          </h1>
          <p className="text-xs text-[#6B6270] inline-flex items-center gap-1 mt-0.5">
            <Lock className="h-3 w-3 text-[#E00078]" aria-hidden="true" />
            Owner-only · Available anytime
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[42px] px-4 py-2 rounded-full jaanify-pink-btn text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New
        </button>
      </header>

      <section className="jaanify-card rounded-[28px] p-4 sm:p-5 space-y-4">
        <div
          role="tablist"
          aria-label="Filter reminders"
          className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[#FFF0F7] border border-[#F6D6E8]"
        >
          {(
            [
              ["upcoming", `Upcoming (${upcomingCount})`],
              ["completed", `Done (${completedCount})`],
              ["all", `All (${reminders.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={filter === id}
              onClick={() => setFilter(id)}
              className={`min-h-[38px] px-2 rounded-full text-xs font-bold whitespace-nowrap transition-all tabular-nums cursor-pointer ${
                filter === id
                  ? "bg-white text-[#E00078] shadow-xs"
                  : "text-[#6B6270] hover:text-[#1D1520]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-2xl bg-[#FFF0F3] border border-[#FECDD3] px-3.5 py-2.5 text-sm text-[#9F1239]"
          >
            {error}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#1D1520]">
                {editing ? "Edit reminder" : "Add private reminder"}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close reminder form"
                className="h-8 w-8 rounded-full hover:bg-white text-[#6B6270] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="rem-title" className="block text-xs font-semibold text-[#1D1520] mb-1">
                  Title
                </label>
                <input
                  id="rem-title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Pick up anniversary flowers"
                  className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                />
              </div>

              <div>
                <label htmlFor="rem-when" className="block text-xs font-semibold text-[#1D1520] mb-1">
                  Date &amp; time
                </label>
                <input
                  id="rem-when"
                  type="datetime-local"
                  value={whenInput}
                  onChange={(e) => setWhenInput(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520] tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="rem-priority" className="block text-xs font-semibold text-[#1D1520] mb-1">
                    Priority
                  </label>
                  <select
                    id="rem-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as PersonalReminder["priority"])}
                    className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3 py-2 text-sm text-[#1D1520]"
                  >
                    <option value="Low">Low</option>
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="rem-repeat" className="block text-xs font-semibold text-[#1D1520] mb-1">
                    Repeat
                  </label>
                  <select
                    id="rem-repeat"
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value as PersonalReminder["repeat"])}
                    className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3 py-2 text-sm text-[#1D1520]"
                  >
                    <option value="None">None</option>
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="rem-desc" className="block text-xs font-semibold text-[#1D1520] mb-1">
                  Notes (optional)
                </label>
                <textarea
                  id="rem-desc"
                  rows={2}
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add personal details…"
                  className="w-full rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                />
              </div>

              <label className="sm:col-span-2 inline-flex items-center gap-2.5 text-sm text-[#1D1520] cursor-pointer">
                <input
                  type="checkbox"
                  checked={notify}
                  onChange={(e) => setNotify(e.target.checked)}
                  className="h-4 w-4 accent-[#E00078]"
                />
                Show notification when due
              </label>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-5 py-2 rounded-full jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Saving…" : editing ? "Save changes" : "Add reminder"}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="min-h-[44px] px-4 py-2 rounded-full border border-[#F0C8DF] bg-white text-[#1D1520] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-[#FFF8FC] border border-[#F6DFEC] p-8 text-center space-y-2">
            <div className="mx-auto h-11 w-11 rounded-2xl bg-[#FCE7F3] text-[#E00078] flex items-center justify-center">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-[#1D1520]">
              {filter === "completed" ? "No completed reminders yet" : "No reminders scheduled"}
            </p>
            <p className="text-xs text-[#6B6270]">
              Keep personal tasks, gifts, and appointments organized here privately.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5" data-testid="reminders-list">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="rounded-2xl bg-[#FFF8FC] border border-[#F5D6E7] p-3.5 sm:p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateReminder(item.id, item.updatedAtMs, {
                        completed: !item.completed,
                      })
                    }
                    aria-label={
                      item.completed
                        ? `Mark reminder '${item.title}' incomplete`
                        : `Complete reminder '${item.title}'`
                    }
                    className={`mt-0.5 h-7 w-7 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      item.completed
                        ? "bg-[#E00078] border-[#E00078] text-white"
                        : "bg-white border-[#F0C8DF] text-transparent hover:border-[#E00078]"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6270]">
                      <span className="tabular-nums font-semibold text-[#1D1520] whitespace-nowrap">
                        {formatReminderWhen(item.snoozeUntilMs ?? item.whenMs)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="whitespace-nowrap">{item.priority}</span>
                      {item.repeat !== "None" && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">{item.repeat}</span>
                        </>
                      )}
                      {item.snoozeUntilMs && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E00078] font-semibold">Snoozed</span>
                        </>
                      )}
                    </div>
                    <h3
                      className={`text-sm font-bold ${
                        item.completed ? "line-through text-[#6B6270]" : "text-[#1D1520]"
                      }`}
                    >
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-[#6B6270] leading-relaxed">{item.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!item.completed && (
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateReminder(item.id, item.updatedAtMs, {
                          snoozeUntilMs: Math.max(Date.now(), item.whenMs) + 3600_000,
                        })
                      }
                      aria-label={`Snooze reminder '${item.title}' by 1 hour`}
                      title="Snooze 1 hour"
                      className="h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#E00078] flex items-center justify-center cursor-pointer"
                    >
                      <Clock className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit reminder '${item.title}'`}
                    className="h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteReminder(item.id)}
                    aria-label={`Delete reminder '${item.title}'`}
                    className="h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
