import { useState, type FormEvent } from "react";
import { BookUser, Plus, UserPlus, X } from "lucide-react";
import {
  buildManualSavedContact,
  isContactPickerSupported,
  pickMobileContacts,
  type SavedMobileContact,
} from "../couple/contacts";

interface ContactsSyncBarProps {
  savedCount: number;
  onImportContacts: (incoming: SavedMobileContact[]) => void;
}

export function ContactsSyncBar({ savedCount, onImportContacts }: ContactsSyncBarProps) {
  const [manualOpen, setManualOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const supported = isContactPickerSupported();

  async function handleDeviceSync() {
    setError("");
    setMessage("");
    if (!supported) {
      setManualOpen(true);
      setMessage("Add a friend's mobile number below to save them to your contacts list.");
      return;
    }
    setBusy(true);
    try {
      const picked = await pickMobileContacts();
      if (picked.length > 0) {
        onImportContacts(picked);
        setMessage(`Synced ${picked.length} mobile contact${picked.length === 1 ? "" : "s"}.`);
      }
    } catch (cause) {
      const text = cause instanceof Error ? cause.message : "Could not read phone contacts.";
      setError(text);
    } finally {
      setBusy(false);
    }
  }

  function handleManualSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const built = buildManualSavedContact(nameInput, phoneInput);
    if (!built) {
      setError("Enter a valid mobile number (7 to 15 digits).");
      return;
    }
    onImportContacts([built]);
    setNameInput("");
    setPhoneInput("");
    setManualOpen(false);
    setMessage(`Saved ${built.name} to your contacts.`);
  }

  return (
    <div className="rounded-2xl border border-pink-100 bg-[#FFF8FB] p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-8 w-8 rounded-full bg-[#FFEAF4] text-[#C4005C] flex items-center justify-center shrink-0">
            <BookUser className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-extrabold text-[#101828] truncate">
              Saved Mobile Contacts
            </p>
            <p className="text-[10.5px] text-[#6A7282] truncate">
              {savedCount > 0
                ? `${savedCount} saved number${savedCount === 1 ? "" : "s"} · Search to find others`
                : "Only saved numbers show here · Search by name/email"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDeviceSync()}
            className="min-h-[32px] px-2.5 rounded-full bg-[#E30076] hover:bg-[#C4005C] text-white text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{busy ? "Syncing…" : supported ? "Sync" : "Add"}</span>
          </button>
          {supported && (
            <button
              type="button"
              onClick={() => setManualOpen((prev) => !prev)}
              aria-label="Add phone number manually"
              className="h-8 w-8 rounded-full border border-pink-200 bg-white hover:bg-[#FFF0F7] text-[#C4005C] flex items-center justify-center cursor-pointer"
            >
              {manualOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      </div>

      {manualOpen && (
        <form onSubmit={handleManualSubmit} className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 pt-1">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Name (optional)"
            aria-label="Contact name"
            className="sm:col-span-2 min-h-[38px] rounded-xl border border-pink-200 bg-white px-3 text-xs text-[#101828] focus:border-[#E30076] focus:outline-none"
          />
          <input
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="+92 300 1234567"
            aria-label="Contact phone number"
            className="sm:col-span-2 min-h-[38px] rounded-xl border border-pink-200 bg-white px-3 text-xs text-[#101828] focus:border-[#E30076] focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-[38px] rounded-xl jaanify-pink-btn text-white text-xs font-bold cursor-pointer"
          >
            Save
          </button>
        </form>
      )}

      {message && (
        <p role="status" className="text-[11px] font-semibold text-[#15803D]">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-[11px] font-semibold text-[#9F1239]">
          {error}
        </p>
      )}
    </div>
  );
}
