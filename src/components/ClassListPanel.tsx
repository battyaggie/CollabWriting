"use client";

import { useEffect, useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { MAX_CLASS_LIST, MAX_NAME_LENGTH, parseClassList } from "@/lib/classList";

interface Props {
  courseCode: string;
  roster: string[];
  /** Only the owner of the class may change the list (a co-teacher sees it). */
  canEdit?: boolean;
}

/**
 * Class page: the teacher pastes the class list (first names only). Students then pick their name when they
 * join, and the teacher can plan groups for an exercise before class.
 */
export function ClassListPanel({ courseCode, roster, canEdit = true }: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(roster.join("\n"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) setText(roster.join("\n"));
  }, [roster, editing]);

  const parsed = parseClassList(text);

  async function save() {
    setError(null);
    if (parsed.duplicates.length > 0) {
      setError(
        `These names appear more than once: ${parsed.duplicates.join(", ")}. Add an initial to tell them apart, e.g. “Anna M.” and “Anna K.”.`
      );
      return;
    }
    if (parsed.tooLong.length > 0) {
      setError(`Names can have at most ${MAX_NAME_LENGTH} characters: ${parsed.tooLong.join(", ")}.`);
      return;
    }
    if (parsed.names.length > MAX_CLASS_LIST) {
      setError(`A class list can have at most ${MAX_CLASS_LIST} names.`);
      return;
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, "courses", courseCode), { roster: parsed.names });
      setEditing(false);
    } catch (err) {
      console.error(err);
      setError("The class list could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white border border-tw-grey-light rounded-xl p-6 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg text-tw-navy m-0">Class list</h2>
        <span className="text-sm text-tw-grey">
          {roster.length === 0 ? "no list yet" : `${roster.length} ${roster.length === 1 ? "name" : "names"}`}
        </span>
      </div>
      <p className="text-sm text-tw-grey m-0">
        Optional. With a class list, students tap their name when they join (instead of typing a nickname), and you can
        plan the groups of an exercise before class: students then land straight in their group. Use{" "}
        <b>first names only</b>; add an initial when two people share a name (“Anna M.”, “Anna K.”). Anyone with the
        class code can see the list.
      </p>
      {!editing ? (
        <>
          {roster.length > 0 && <p className="text-sm text-tw-navy m-0">{roster.join(", ")}</p>}
          {canEdit ? (
            <button type="button" className="tw-btn tw-btn-secondary self-start" onClick={() => setEditing(true)}>
              {roster.length === 0 ? "Add a class list" : "Edit the class list"}
            </button>
          ) : (
            <p className="text-xs text-tw-grey m-0">Only the teacher who owns this class can change the list.</p>
          )}
        </>
      ) : (
        <>
          <div className="tw-field">
            <label htmlFor="classList">One first name per line (you can paste a column from Excel or Moodle)</label>
            <textarea
              id="classList"
              rows={10}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="font-mono text-sm border border-tw-grey-light rounded-md p-2"
              placeholder={"Anna M.\nAnna K.\nBen\nCarla"}
            />
            <span className="text-xs text-tw-grey">
              {parsed.names.length} {parsed.names.length === 1 ? "name" : "names"}
              {parsed.duplicates.length > 0 && ` · appear twice: ${parsed.duplicates.join(", ")}`}
              . If you paste several columns, only the first one is kept. Changing a name later means that student
              has to choose a new PIN.
            </span>
          </div>
          {error && <p className="text-sm text-[#C1440E] m-0">{error}</p>}
          <div className="flex gap-3">
            <button type="button" className="tw-btn tw-btn-primary" disabled={busy} onClick={save}>
              {busy ? "Saving…" : "Save class list"}
            </button>
            <button
              type="button"
              className="tw-btn tw-btn-secondary"
              disabled={busy}
              onClick={() => {
                setEditing(false);
                setError(null);
              }}
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </div>
  );
}
