import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Bell,
  CalendarHeart,
  Check,
  ChevronRight,
  Crown,
  Gift,
  Heart,
  Image as ImageIcon,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  ThumbsUp,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  COUPLE_SECTIONS,
  dateText,
  daysUntil,
  deriveGoalState,
  isPartnerFacilityLocked,
  parsePreferences,
  type CoupleEntry,
  type CoupleProfile,
  type CoupleSectionId,
  type DirectoryUser,
  type FavoriteNote,
  type PairingState,
} from "../couple/model";
import { PairingStatesCard } from "./PairingStatesCard";

type SharedCollectionSection = Exclude<CoupleSectionId, "about" | "likes">;

interface CoupleSpaceViewProps {
  currentUid: string;
  pairing: PairingState;
  ownProfile: CoupleProfile | null;
  partnerProfile: CoupleProfile | null;
  entriesBySection: Record<SharedCollectionSection, CoupleEntry[]>;
  favorites: FavoriteNote[];
  remindersCount: number;
  busy: boolean;
  error: string;
  onSendInvite: (recipientUid: string) => Promise<void>;
  onCancelInvite: (recipientUid: string) => Promise<void>;
  onAcceptInvite: (senderUid: string) => Promise<void>;
  onDeclineInvite: (senderUid: string) => Promise<void>;
  onOpenSeparation: () => void;
  onCreateEntry: (section: SharedCollectionSection, payload: Record<string, unknown>) => Promise<void>;
  onUpdateEntry: (
    section: Exclude<SharedCollectionSection, "notes">,
    entryId: string,
    expectedUpdatedAtMs: number | null,
    changes: Record<string, unknown>
  ) => Promise<void>;
  onDeleteEntry: (
    section: Exclude<SharedCollectionSection, "notes">,
    entryId: string
  ) => Promise<void>;
  onToggleFavoriteNote: (noteId: string, isCurrentlyFavorite: boolean) => Promise<void>;
  onOpenReminders: () => void;
  onOpenProfile: (subTab?: "profile" | "preferences" | "privacy" | "support") => void;
  onSearchUsers?: (queryText: string) => Promise<DirectoryUser[]>;
  hasPremium: boolean;
  onOpenPremium: () => void;
}

const NOTE_BACKGROUNDS: Record<"Blush" | "Rose" | "Lavender", string> = {
  Blush: "bg-[#FFF5FA] border-[#F5D2E4]",
  Rose: "bg-[#FCE7F3] border-[#F5B7D6]",
  Lavender: "bg-[#F5F3FF] border-[#DDD6FE]",
};

interface HubTileConfig {
  id: CoupleSectionId | "reminders";
  title: string;
  subtitle: string;
  icon: typeof CalendarHeart;
}

const HUB_TILES: HubTileConfig[] = [
  { id: "dates", title: "Important Dates", subtitle: "Anniversaries & countdowns", icon: CalendarHeart },
  { id: "about", title: "About Partner", subtitle: "Shared profile details", icon: User },
  { id: "likes", title: "Likes & Dislikes", subtitle: "Favorites & preferences", icon: ThumbsUp },
  { id: "memories", title: "Our Memories", subtitle: "Moments saved together", icon: ImageIcon },
  { id: "wishlist", title: "Wishlist", subtitle: "Gifts, dates & plans", icon: Gift },
  { id: "goals", title: "Our Goals", subtitle: "Shared milestones", icon: Target },
  { id: "reminders", title: "Reminders", subtitle: "Private personal reminders", icon: Bell },
  { id: "notes", title: "Love Notes", subtitle: "Sweet notes kept close", icon: Mail },
];

export function CoupleSpaceView({
  currentUid,
  pairing,
  ownProfile,
  partnerProfile,
  entriesBySection,
  favorites,
  remindersCount,
  busy,
  error,
  onSendInvite,
  onCancelInvite,
  onAcceptInvite,
  onDeclineInvite,
  onOpenSeparation,
  onCreateEntry,
  onUpdateEntry,
  onDeleteEntry,
  onToggleFavoriteNote,
  onOpenReminders,
  onOpenProfile,
  onSearchUsers,
  hasPremium,
  onOpenPremium,
}: CoupleSpaceViewProps) {
  // null = main Partner Hub 2x4 grid view; section ID = focused Couple Space section detail
  const [selectedSection, setSelectedSection] = useState<CoupleSectionId | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CoupleEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Shared form fields across sections
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dateValue, setDateValue] = useState(dateText());
  const [category, setCategory] = useState("Anniversary");
  const [annual, setAnnual] = useState(true);
  const [reminder, setReminder] = useState("Week before");
  const [location, setLocation] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [price, setPrice] = useState("");
  const [progress, setProgress] = useState(25);
  const [milestones, setMilestones] = useState("");
  const [noteBg, setNoteBg] = useState<"Blush" | "Rose" | "Lavender">("Blush");

  function openNewForm(section: SharedCollectionSection) {
    setEditingEntry(null);
    setFormError("");
    setTitle("");
    setDescription("");
    setDateValue(dateText());
    setCategory(section === "dates" ? "Anniversary" : section === "wishlist" ? "Gift" : "Together");
    setAnnual(true);
    setReminder("Week before");
    setLocation("");
    setPriority("Normal");
    setPrice("");
    setProgress(25);
    setMilestones("");
    setNoteBg("Blush");
    setShowForm(true);
  }

  function openEditForm(entry: CoupleEntry) {
    setEditingEntry(entry);
    setFormError("");
    setTitle(entry.title);
    setDescription(entry.description);
    setDateValue(entry.date || dateText());
    setCategory(entry.category || "Other");
    setAnnual(Boolean(entry.annual));
    setReminder(entry.reminder || "None");
    setLocation(entry.location || "");
    setPriority(entry.priority || "Normal");
    setPrice(entry.price || "");
    setProgress(typeof entry.progress === "number" ? entry.progress : 0);
    setMilestones(entry.milestones || "");
    setNoteBg(entry.background || "Blush");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingEntry(null);
    setFormError("");
  }

  async function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    if (!selectedSection || selectedSection === "about" || selectedSection === "likes") return;

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (!cleanTitle) {
      setFormError("Enter a title before saving.");
      return;
    }
    if (cleanTitle.length > 120) {
      setFormError("Title must be 120 characters or fewer.");
      return;
    }
    if (cleanDesc.length > 1500) {
      setFormError("Details must be 1,500 characters or fewer.");
      return;
    }

    let payload: Record<string, unknown> = {
      title: cleanTitle,
      description: cleanDesc,
    };

    if (selectedSection === "dates") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        setFormError("Choose a valid date (YYYY-MM-DD).");
        return;
      }
      payload = { ...payload, category, date: dateValue, annual, reminder };
    } else if (selectedSection === "memories") {
      payload = { ...payload, date: dateValue, location: location.trim().slice(0, 120) };
    } else if (selectedSection === "wishlist") {
      payload = {
        ...payload,
        category,
        priority,
        price: price.trim().slice(0, 40),
        date: dateValue,
        completed: editingEntry ? Boolean(editingEntry.completed) : false,
        image: "",
      };
    } else if (selectedSection === "goals") {
      const derived = deriveGoalState(progress, editingEntry?.completedDate || "");
      if (!derived) {
        setFormError("Progress must be an integer between 0 and 100.");
        return;
      }
      payload = {
        ...payload,
        category,
        startDate: editingEntry?.startDate || dateText(),
        date: dateValue,
        progress: derived.progress,
        status: derived.status,
        milestones: milestones.trim().slice(0, 500),
        completedDate: derived.completedDate,
      };
    } else if (selectedSection === "notes") {
      payload = { ...payload, background: noteBg, replyTo: "" };
    }

    setSaving(true);
    setFormError("");
    try {
      if (editingEntry && selectedSection !== "notes") {
        await onUpdateEntry(selectedSection, editingEntry.id, editingEntry.updatedAtMs, payload);
      } else {
        await onCreateEntry(selectedSection, payload);
      }
      closeForm();
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : "Could not save item. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function tileMeta(tileId: HubTileConfig["id"]): string {
    if (tileId === "reminders") {
      return remindersCount === 0 ? "Owner-only · Open" : `${remindersCount} private`;
    }
    if (tileId === "about") {
      return partnerProfile?.shared ? "Shared profile" : "Private by default";
    }
    if (tileId === "likes") {
      const count = partnerProfile?.shared ? parsePreferences(partnerProfile.preferences).length : 0;
      return count > 0 ? `${count} shared` : "Preferences";
    }
    const count = entriesBySection[tileId].length;
    return count === 0 ? "Tap to add" : `${count} ${count === 1 ? "saved" : "saved"}`;
  }

  const favoriteIds = new Set(favorites.map((item) => item.noteId));
  const partnerName =
    partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";

  // Focused Couple Space section screen (only accessible when Premium is active)
  if (pairing.status === "connected" && selectedSection && !isPartnerFacilityLocked(selectedSection, hasPremium)) {
    const activeMeta = COUPLE_SECTIONS.find((s) => s.id === selectedSection);
    return (
      <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-3.5">
        {/* Quick Section Pill Strip */}
        <div
          role="tablist"
          aria-label="Couple Space sections"
          className="flex flex-wrap gap-1.5"
        >
          {COUPLE_SECTIONS.map((section) => {
            const selected = selectedSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setSelectedSection(section.id);
                  closeForm();
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selected
                    ? "bg-[#E30076] text-white shadow-sm"
                    : "bg-white border border-pink-100 text-[#6A7282] hover:text-[#101828]"
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </div>

        {/* Reference-matched Couple Space Section Container */}
        <section
          data-testid="couple-space-sections"
          className="rounded-[26px] border border-pink-100 bg-white shadow-[0_6px_24px_-4px_rgba(227,0,118,0.08)] overflow-hidden"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-4 py-3 border-b border-pink-100 bg-gradient-to-r from-[#FFF0F7] to-white sm:px-5">
            <button
              type="button"
              onClick={() => {
                setSelectedSection(null);
                closeForm();
              }}
              aria-label="Back to Partner Hub"
              className="grid size-10 place-items-center justify-self-start rounded-full text-[#C4005C] hover:bg-pink-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <h1 className="text-center text-[16px] sm:text-lg font-black text-[#101828] truncate">
              {activeMeta?.label ?? "Couple Space"}
            </h1>
            <div className="justify-self-end">
              {selectedSection !== "about" && selectedSection !== "likes" && (
                <button
                  type="button"
                  onClick={() => openNewForm(selectedSection)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
          {showForm && selectedSection !== "about" && selectedSection !== "likes" && (
            <form
              onSubmit={handleFormSubmit}
              className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-[#1D1520]">
                  {editingEntry ? "Edit entry" : "New entry"}
                </h4>
                <button
                  type="button"
                  onClick={closeForm}
                  aria-label="Close entry form"
                  className="h-8 w-8 rounded-full hover:bg-white text-[#6B6270] flex items-center justify-center cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="entry-title" className="block text-xs font-semibold text-[#1D1520] mb-1">
                    Title
                  </label>
                  <input
                    id="entry-title"
                    type="text"
                    required
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      selectedSection === "dates"
                        ? "e.g., First Anniversary"
                        : selectedSection === "memories"
                          ? "e.g., Late-night chai by the lake"
                          : selectedSection === "wishlist"
                            ? "e.g., Weekend trip to the mountains"
                            : selectedSection === "goals"
                              ? "e.g., Save for our autumn trip"
                              : "e.g., Thinking of you today"
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                  />
                </div>

                {(selectedSection === "dates" ||
                  selectedSection === "memories" ||
                  selectedSection === "wishlist" ||
                  selectedSection === "goals") && (
                  <div>
                    <label htmlFor="entry-date" className="block text-xs font-semibold text-[#1D1520] mb-1">
                      {selectedSection === "goals" ? "Target date" : "Date"}
                    </label>
                    <input
                      id="entry-date"
                      type="date"
                      value={dateValue}
                      onChange={(e) => setDateValue(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520] tabular-nums"
                    />
                  </div>
                )}

                {selectedSection === "dates" && (
                  <div>
                    <label htmlFor="entry-category" className="block text-xs font-semibold text-[#1D1520] mb-1">
                      Category
                    </label>
                    <select
                      id="entry-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                    >
                      <option value="Anniversary">Anniversary</option>
                      <option value="Birthday">Birthday</option>
                      <option value="Trip">Trip</option>
                      <option value="Milestone">Milestone</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                )}

                {selectedSection === "dates" && (
                  <label className="sm:col-span-2 inline-flex items-center gap-2.5 text-sm text-[#1D1520] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annual}
                      onChange={(e) => setAnnual(e.target.checked)}
                      className="h-4 w-4 accent-[#E00078]"
                    />
                    Repeat annually
                  </label>
                )}

                {selectedSection === "memories" && (
                  <div>
                    <label htmlFor="entry-location" className="block text-xs font-semibold text-[#1D1520] mb-1">
                      Location
                    </label>
                    <input
                      id="entry-location"
                      type="text"
                      maxLength={120}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City or favourite place"
                      className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                    />
                  </div>
                )}

                {selectedSection === "wishlist" && (
                  <>
                    <div>
                      <label htmlFor="entry-priority" className="block text-xs font-semibold text-[#1D1520] mb-1">
                        Priority
                      </label>
                      <select
                        id="entry-priority"
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                      >
                        <option value="High">High</option>
                        <option value="Normal">Normal</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="entry-price" className="block text-xs font-semibold text-[#1D1520] mb-1">
                        Estimated budget (optional)
                      </label>
                      <input
                        id="entry-price"
                        type="text"
                        maxLength={40}
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="e.g., $120"
                        className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                      />
                    </div>
                  </>
                )}

                {selectedSection === "goals" && (
                  <>
                    <div>
                      <label htmlFor="entry-progress" className="block text-xs font-semibold text-[#1D1520] mb-1">
                        Progress · <span className="tabular-nums">{progress}%</span>
                      </label>
                      <input
                        id="entry-progress"
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={progress}
                        onChange={(e) => setProgress(Number(e.target.value))}
                        className="w-full min-h-[44px] accent-[#E00078]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="entry-milestones" className="block text-xs font-semibold text-[#1D1520] mb-1">
                        Milestones (optional)
                      </label>
                      <input
                        id="entry-milestones"
                        type="text"
                        maxLength={500}
                        value={milestones}
                        onChange={(e) => setMilestones(e.target.value)}
                        placeholder="Next milestone or step"
                        className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
                      />
                    </div>
                  </>
                )}

                {selectedSection === "notes" && (
                  <div className="sm:col-span-2">
                    <span className="block text-xs font-semibold text-[#1D1520] mb-1.5">Card tone</span>
                    <div className="flex gap-2">
                      {(["Blush", "Rose", "Lavender"] as const).map((tone) => (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => setNoteBg(tone)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
                            noteBg === tone
                              ? "border-[#E00078] bg-[#FCE7F3] text-[#B4005B]"
                              : "border-[#F0C8DF] bg-white text-[#6B6270]"
                          }`}
                        >
                          {tone}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label htmlFor="entry-desc" className="block text-xs font-semibold text-[#1D1520] mb-1">
                    {selectedSection === "notes" ? "Message" : "Details"}
                  </label>
                  <textarea
                    id="entry-desc"
                    rows={3}
                    maxLength={1500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Write details for both of you…"
                    className="w-full rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2.5 text-sm text-[#1D1520]"
                  />
                </div>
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
                  {saving ? "Saving…" : editingEntry ? "Save changes" : "Save entry"}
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

          {selectedSection === "about" && (
            <div className="space-y-4">
              {partnerProfile?.shared ? (
                <div className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-5 space-y-4">
                  <div>
                    <h4 className="text-base font-extrabold text-[#1D1520]">
                      {partnerProfile.name || "Your Partner"}
                      {partnerProfile.nickname ? ` (${partnerProfile.nickname})` : ""}
                    </h4>
                    <p className="text-xs text-[#6B6270] mt-0.5">
                      {[partnerProfile.occupation, partnerProfile.birthday].filter(Boolean).join(" · ") ||
                        "Shared partner profile"}
                    </p>
                  </div>
                  {partnerProfile.bio && (
                    <p className="text-sm text-[#1D1520] leading-relaxed">{partnerProfile.bio}</p>
                  )}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#F5D2E4] text-sm">
                    {[
                      ["Favourite food", partnerProfile.food],
                      ["Favourite colour", partnerProfile.color],
                      ["Music", partnerProfile.music],
                      ["Favourite places", partnerProfile.places],
                      ["Hobbies", partnerProfile.hobbies],
                      ["Interests", partnerProfile.interests],
                    ]
                      .filter(([, value]) => Boolean(value))
                      .map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-xs font-medium text-[#6B6270]">{label}</dt>
                          <dd className="text-sm font-semibold text-[#1D1520] mt-0.5">{value}</dd>
                        </div>
                      ))}
                  </dl>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-5 space-y-2">
                  <p className="text-sm font-bold text-[#1D1520]">
                    Your partner has not shared their profile yet
                  </p>
                  <p className="text-xs text-[#6B6270] leading-relaxed">
                    Profiles stay private by default until your partner turns on profile sharing.
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={() => onOpenProfile("profile")}
                className="min-h-[44px] px-5 py-2 rounded-full border border-[#F0C8DF] bg-white hover:bg-[#FFF5FA] text-sm font-bold text-[#C40066] cursor-pointer"
              >
                Manage your own profile sharing
              </button>
            </div>
          )}

          {selectedSection === "likes" && (() => {
            const partnerPrefs = partnerProfile?.shared
              ? parsePreferences(partnerProfile.preferences)
              : [];
            const likes = partnerPrefs.filter((p) => p.kind === "Like");
            const dislikes = partnerPrefs.filter((p) => p.kind === "Dislike");
            return (
              <div className="space-y-4">
                {partnerProfile?.shared && partnerPrefs.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-2">
                      <h4 className="text-sm font-bold text-[#1D1520]">
                        {partnerName}’s Likes ({likes.length})
                      </h4>
                      {likes.length === 0 ? (
                        <p className="text-xs text-[#6B6270]">No likes listed yet.</p>
                      ) : (
                        <ul className="space-y-1.5">
                          {likes.map((item, idx) => (
                            <li key={`${item.category}-${idx}`} className="text-sm text-[#1D1520]">
                              <span className="font-semibold">{item.text}</span>
                              <span className="text-xs text-[#6B6270]"> · {item.category}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-2">
                      <h4 className="text-sm font-bold text-[#1D1520]">
                        {partnerName}’s Dislikes ({dislikes.length})
                      </h4>
                      {dislikes.length === 0 ? (
                        <p className="text-xs text-[#6B6270]">No dislikes listed yet.</p>
                      ) : (
                        <ul className="space-y-1.5">
                          {dislikes.map((item, idx) => (
                            <li key={`${item.category}-${idx}`} className="text-sm text-[#1D1520]">
                              <span className="font-semibold">{item.text}</span>
                              <span className="text-xs text-[#6B6270]"> · {item.category}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-5 space-y-1.5">
                    <p className="text-sm font-bold text-[#1D1520]">No shared preferences yet</p>
                    <p className="text-xs text-[#6B6270]">
                      Add Likes &amp; Dislikes in your profile and turn on sharing so both of you
                      can remember the little details.
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onOpenProfile("preferences")}
                  className="min-h-[44px] px-5 py-2 rounded-full border border-[#F0C8DF] bg-white hover:bg-[#FFF5FA] text-sm font-bold text-[#C40066] cursor-pointer"
                >
                  Edit your Likes &amp; Dislikes
                </button>
              </div>
            );
          })()}

          {selectedSection === "dates" && (
            <div className="space-y-3">
              {entriesBySection.dates.length === 0 ? (
                <p className="text-sm text-[#6B6270] py-6 text-center">
                  No important dates saved yet. Add your anniversary, birthdays, or trips.
                </p>
              ) : (
                entriesBySection.dates.map((item) => {
                  const countdown = item.date ? daysUntil(item.date, Boolean(item.annual)) : null;
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6270]">
                          <CalendarHeart className="h-3.5 w-3.5 text-[#E00078] shrink-0" aria-hidden="true" />
                          <span className="whitespace-nowrap">{item.category || "Date"}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums whitespace-nowrap">{item.date}</span>
                          {countdown !== null && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-[#E00078] tabular-nums whitespace-nowrap">
                                {countdown === 0 ? "Today" : `${countdown} days away`}
                              </span>
                            </>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-[#1D1520]">{item.title}</h4>
                        {item.description && (
                          <p className="text-xs text-[#6B6270] leading-relaxed">{item.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          aria-label={`Edit date '${item.title}'`}
                          className="h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteEntry("dates", item.id)}
                          aria-label={`Delete date '${item.title}'`}
                          className="h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {selectedSection === "memories" && (
            <div className="space-y-3">
              {entriesBySection.memories.length === 0 ? (
                <p className="text-sm text-[#6B6270] py-6 text-center">
                  No shared memories yet. Save a favorite moment together.
                </p>
              ) : (
                entriesBySection.memories.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6270]">
                        <Sparkles className="h-3.5 w-3.5 text-[#E00078] shrink-0" aria-hidden="true" />
                        {item.date && <span className="tabular-nums">{item.date}</span>}
                        {item.location && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              {item.location}
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-[#1D1520]">{item.title}</h4>
                      {item.description && (
                        <p className="text-xs text-[#6B6270] leading-relaxed">{item.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        aria-label={`Edit memory '${item.title}'`}
                        className="h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteEntry("memories", item.id)}
                        aria-label={`Delete memory '${item.title}'`}
                        className="h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {selectedSection === "wishlist" && (
            <div className="space-y-3">
              {entriesBySection.wishlist.length === 0 ? (
                <p className="text-sm text-[#6B6270] py-6 text-center">
                  Your shared wishlist is empty. Add gifts, dates, or trips.
                </p>
              ) : (
                entriesBySection.wishlist.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          void onUpdateEntry("wishlist", item.id, item.updatedAtMs, {
                            completed: !item.completed,
                          })
                        }
                        aria-label={
                          item.completed
                            ? `Mark '${item.title}' as not completed`
                            : `Mark '${item.title}' as completed`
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
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6270]">
                          <Gift className="h-3.5 w-3.5 text-[#E00078] shrink-0" aria-hidden="true" />
                          <span>{item.priority || "Normal"} priority</span>
                          {item.price && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{item.price}</span>
                            </>
                          )}
                        </div>
                        <h4
                          className={`text-sm font-bold ${
                            item.completed ? "line-through text-[#6B6270]" : "text-[#1D1520]"
                          }`}
                        >
                          {item.title}
                        </h4>
                        {item.description && (
                          <p className="text-xs text-[#6B6270] leading-relaxed">{item.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        aria-label={`Edit wish '${item.title}'`}
                        className="h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteEntry("wishlist", item.id)}
                        aria-label={`Delete wish '${item.title}'`}
                        className="h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {selectedSection === "goals" && (
            <div className="space-y-3">
              {entriesBySection.goals.length === 0 ? (
                <p className="text-sm text-[#6B6270] py-6 text-center">
                  No shared goals yet. Track milestones you are building together.
                </p>
              ) : (
                entriesBySection.goals.map((item) => {
                  const pct = Number(item.progress ?? 0);
                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6270]">
                            <Target className="h-3.5 w-3.5 text-[#E00078] shrink-0" aria-hidden="true" />
                            <span>{item.status || "Pending"}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-[#1D1520] tabular-nums">{pct}%</span>
                            {item.date && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">Target {item.date}</span>
                              </>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-[#1D1520]">{item.title}</h4>
                          {item.description && <p className="text-xs text-[#6B6270]">{item.description}</p>}
                          {item.milestones && (
                            <p className="text-xs text-[#6B6270]">Milestone: {item.milestones}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            aria-label={`Edit goal '${item.title}'`}
                            className="h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteEntry("goals", item.id)}
                            aria-label={`Delete goal '${item.title}'`}
                            className="h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-[#F5D2E4] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#E00078] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {selectedSection === "notes" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {entriesBySection.notes.length === 0 ? (
                <p className="sm:col-span-2 text-sm text-[#6B6270] py-6 text-center">
                  No love notes yet. Leave a note your partner can keep close.
                </p>
              ) : (
                entriesBySection.notes.map((item) => {
                  const isFav = favoriteIds.has(item.id);
                  const toneClass = NOTE_BACKGROUNDS[item.background || "Blush"];
                  return (
                    <article key={item.id} className={`rounded-2xl border p-4 space-y-2 ${toneClass}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#6B6270]">
                            {item.author === currentUid ? "From you" : `From ${partnerName}`}
                          </p>
                          <h4 className="text-sm font-bold text-[#1D1520] mt-0.5">{item.title}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => void onToggleFavoriteNote(item.id, isFav)}
                          aria-label={
                            isFav ? `Unfavorite note '${item.title}'` : `Favorite note '${item.title}'`
                          }
                          aria-pressed={isFav}
                          className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            isFav ? "text-[#E00078] bg-white/80" : "text-[#6B6270] hover:bg-white/60"
                          }`}
                        >
                          <Star className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} aria-hidden="true" />
                        </button>
                      </div>
                      {item.description && (
                        <p className="text-sm text-[#1D1520] leading-relaxed whitespace-pre-wrap">
                          {item.description}
                        </p>
                      )}
                      <div className="pt-1 flex items-center gap-1 text-[11px] text-[#6B6270]">
                        <Heart className="h-3 w-3 text-[#E00078]" aria-hidden="true" />
                        <span>Kept in Couple Space</span>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}
          </div>
        </section>
      </div>
    );
  }

  // Main Partner Hub view (matching ref-partner.png and ref-empty-top.png)
  return (
    <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
      {/* Centered Partner Hub ♥ Header with Glowing Pink Shield Button */}
      <header className="relative flex items-center justify-center py-1">
        <div className="text-center px-12">
          <h1 className="text-[22px] font-black tracking-tight text-[#101828] inline-flex items-center justify-center gap-1.5">
            <span>Partner Hub</span>
            <span className="text-[#E30076]" aria-hidden="true">
              ♥
            </span>
          </h1>
          <p className="text-[11.5px] text-[#6A7282] mt-0.5">
            Your private couple space.
          </p>
        </div>

        <button
          type="button"
          aria-label={
            pairing.status === "connected" ? "Separation request" : "Partner privacy and safety"
          }
          onClick={() => {
            if (pairing.status === "connected") {
              onOpenSeparation();
            } else {
              onOpenProfile("privacy");
            }
          }}
          className="absolute right-0 top-1/2 -translate-y-1/2 h-11 w-11 rounded-[16px] bg-gradient-to-br from-[#FF3B9A] to-[#D9006E] shadow-[0_6px_18px_rgba(227,0,118,0.34)] text-white flex items-center justify-center cursor-pointer transition-transform active:scale-95"
        >
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Crisp White "Open Couple Space ›" Bar matching ref-partner.png */}
      {pairing.status === "connected" && (
        <button
          type="button"
          onClick={() => {
            if (!hasPremium) {
              onOpenPremium();
              return;
            }
            setSelectedSection("dates");
            closeForm();
          }}
          className="flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-pink-100/80 bg-white px-4 py-2.5 text-[14px] font-bold text-[#C4005C] shadow-[0_4px_16px_-4px_rgba(227,0,118,0.07)] hover:bg-[#FFF9FC] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            {!hasPremium && <Lock className="h-4 w-4 text-[#E30076]" aria-hidden="true" />}
            <span>{hasPremium ? "Open Couple Space" : "Unlock Couple Space"}</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#C4005C]" aria-hidden="true" />
        </button>
      )}

      <PairingStatesCard
        currentUid={currentUid}
        pairing={pairing}
        ownProfile={ownProfile}
        partnerProfile={partnerProfile}
        dates={entriesBySection.dates}
        goals={entriesBySection.goals}
        busy={busy}
        onSendInvite={onSendInvite}
        onCancelInvite={onCancelInvite}
        onAcceptInvite={onAcceptInvite}
        onDeclineInvite={onDeclineInvite}
        onSearchUsers={onSearchUsers}
        onOpenEditProfile={() => onOpenProfile("profile")}
      />

      {error && (
        <p
          role="alert"
          className="rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-4 py-3 text-sm text-[#9F1239]"
        >
          {error}
        </p>
      )}

      {/* Compact Premium Upgrade Strip when Partner Facilities are locked */}
      {!hasPremium && pairing.status !== "checking" && (
        <div
          data-testid="partner-premium-banner"
          className="rounded-[20px] bg-gradient-to-r from-[#E91E63] via-[#D81B60] to-[#B80054] px-4 py-3 text-white shadow-[0_8px_22px_-6px_rgba(227,0,118,0.36)] flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-black leading-tight flex items-center gap-1.5">
              <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Partner Premium</span>
            </h3>
            <p className="text-[11px] text-white/90 mt-0.5 truncate">
              Upgrade to unlock couple space.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPremium}
            className="shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white text-[#D81B60] hover:bg-[#FFF5FA] text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1 shadow-sm cursor-pointer"
          >
            <Crown className="h-3 w-3" aria-hidden="true" />
            Get Premium
          </button>
        </div>
      )}

      {/* Unconnected / Pending: 2-Column "What You'll Unlock Together?" Card matching ref-empty-top.png */}
      {pairing.status !== "connected" && pairing.status !== "checking" && (
        <section
          data-testid="couple-space-empty-locked"
          className="jaanify-card rounded-[26px] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[17px] font-black text-[#101828]">
              What You’ll Unlock <span className="text-[#E30076]">Together?</span>
            </h3>
            <span className="shrink-0 rounded-full bg-[#FFEAF4] px-3 py-1 text-[10px] font-extrabold text-[#C4005C]">
              {hasPremium ? "COUPLE HUB" : "PREMIUM"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {HUB_TILES.map((tile) => {
              const Icon = tile.icon;
              const lockedByPremium = isPartnerFacilityLocked(tile.id, hasPremium);
              const isReminders = tile.id === "reminders";
              const isAbout = tile.id === "about";
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    if (lockedByPremium) {
                      onOpenPremium();
                      return;
                    }
                    if (isReminders) onOpenReminders();
                    else if (isAbout) onOpenProfile("profile");
                  }}
                  className="relative min-h-[112px] rounded-2xl border border-pink-100/80 bg-gradient-to-br from-[#FFF2F8] to-white p-3.5 text-center flex flex-col items-center justify-center gap-1.5 shadow-[0_3px_12px_-4px_rgba(227,0,118,0.08)] hover:border-pink-300 transition-all cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-[#E30076] text-white flex items-center justify-center"
                  >
                    <Lock className="h-3 w-3" />
                  </span>
                  <Icon className="h-6 w-6 text-[#E30076] mb-0.5" aria-hidden="true" />
                  <p className="text-[12px] font-extrabold text-[#101828] leading-tight">
                    {tile.title}
                  </p>
                  <p className="text-[10.5px] font-bold text-[#C4005C]">
                    {lockedByPremium
                      ? "Premium Plan"
                      : isReminders
                        ? "Available now"
                        : isAbout
                          ? "Edit profile"
                          : "Unlocks when paired"}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Connected: "Your Couple Space" 2-Column Interactive Grid matching ref-partner.png */}
      {pairing.status === "connected" && (
        <section data-testid="couple-space-sections" className="space-y-3.5 pt-1">
          <div className="flex items-center justify-between gap-2 px-1">
            <div>
              <h3 className="text-[19px] font-black text-[#101828]">Your Couple Space</h3>
              <p className="text-xs text-[#6A7282] mt-0.5">
                {hasPremium
                  ? "All partner features unlocked."
                  : "Upgrade to unlock couple space."}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPremium}
              className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                hasPremium
                  ? "bg-[#DCFCE7] text-[#15803D]"
                  : "bg-[#FFEAF4] text-[#C4005C] hover:bg-[#FCE7F3]"
              }`}
            >
              {hasPremium ? (
                <>
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  PREMIUM
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  LOCKED
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {HUB_TILES.map((tile) => {
              const Icon = tile.icon;
              const locked = isPartnerFacilityLocked(tile.id, hasPremium);
              return (
                <button
                  key={tile.id}
                  type="button"
                  data-testid={`partner-facility-${tile.id}`}
                  onClick={() => {
                    if (locked) {
                      onOpenPremium();
                      return;
                    }
                    if (tile.id === "reminders") {
                      onOpenReminders();
                    } else {
                      setSelectedSection(tile.id);
                      closeForm();
                    }
                  }}
                  className={`relative jaanify-card rounded-[22px] p-4 text-left hover:shadow-[0_8px_26px_-4px_rgba(227,0,118,0.14)] active:scale-[0.98] transition-all flex flex-col gap-3 cursor-pointer ${
                    locked ? "opacity-95" : ""
                  }`}
                >
                  {locked && (
                    <span
                      title="Requires Jaanify Premium Plan"
                      className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] border border-[#F5B7D6] px-2 py-0.5 text-[10px] font-extrabold text-[#C4005C]"
                    >
                      <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                      Premium
                    </span>
                  )}
                  <div
                    className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                      locked
                        ? "bg-[#F9EBF2] text-[#B84C7E]"
                        : "bg-[#FCE7F3] text-[#E30076]"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[14px] font-extrabold text-[#101828] leading-tight truncate">
                      {tile.title}
                    </h4>
                    <p className="text-[11px] font-bold text-[#C4005C] mt-1 truncate">
                      {locked ? "Tap to unlock" : tileMeta(tile.id)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
