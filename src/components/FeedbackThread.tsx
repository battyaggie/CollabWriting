"use client";

import { useEffect, useRef, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { colorFor, isTeacherColor } from "@/lib/colors";
import type { Anchor } from "@/lib/doc";
import { ConfirmAction } from "@/components/ConfirmAction";
import type { FeedbackDoc, FeedbackKind } from "@/lib/types";

interface Props {
  classId: string;
  groupId: string;
  studentId?: string;
  alias?: string;
  colorIndex?: number;
  /** hide the composer (used on the projector view) */
  readOnly?: boolean;
  /** show only the teacher's comments (used next to the group's own writing) */
  teacherOnly?: boolean;
  /** stamped on every comment posted here, and used to show only that kind (peer also shows older, untagged entries) */
  kind?: FeedbackKind;
  /** newest comment first (default: oldest first) */
  newestFirst?: boolean;
  /** show a "done" tick on every comment, for the group the comments are about */
  canTick?: boolean;
}

export type FeedbackEntry = FeedbackDoc & { id: string };

/** All feedback on a group's text, live. Pass null to listen to nothing. */
export function useFeedbackEntries(classId: string, groupId: string | null): FeedbackEntry[] {
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  useEffect(() => {
    setEntries([]);
    if (!groupId) return;
    const q = query(collection(db, "classes", classId, "groups", groupId, "feedback"), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      setEntries(snap.docs.map((d) => ({ id: d.id, ...(d.data() as FeedbackDoc) })));
    });
    return () => unsub();
  }, [classId, groupId]);
  return entries;
}

/** The comments that point at a highlighted part of the text, in the form the text box wants them. */
export function anchorsOf(entries: FeedbackEntry[]): (Anchor & { id: string })[] {
  return entries
    .filter((e) => !!e.quote)
    .map((e) => ({ id: e.id, start: e.start ?? 0, end: e.end ?? 0, quote: e.quote as string }));
}

/** The highlighted words a comment is about. */
export function QuotedText({ quote }: { quote: string }) {
  return (
    <p className="m-0 mb-1.5 pl-3 border-l-4 border-[#FFE066] text-sm italic text-tw-grey line-clamp-4">
      &ldquo;{quote}&rdquo;
    </p>
  );
}

interface ComposerProps {
  classId: string;
  groupId: string;
  studentId: string;
  alias: string;
  colorIndex: number;
  selection: Anchor;
  onDone: () => void;
  kind?: FeedbackKind;
}

/** The small box that opens next to highlighted text: write a comment about exactly that part. */
export function CommentComposer({ classId, groupId, studentId, alias, colorIndex, selection, onDone, kind }: ComposerProps) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  async function post() {
    if (!draft.trim() || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await addDoc(collection(db, "classes", classId, "groups", groupId, "feedback"), {
        studentId,
        alias,
        colorIndex,
        text: draft.trim(),
        createdAt: Date.now(),
        ...(kind ? { kind } : {}),
        quote: selection.quote,
        start: selection.start,
        end: selection.end,
      } as FeedbackDoc);
      onDone();
    } catch (err) {
      console.error(err);
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <div className="bg-white border border-tw-blue-light rounded-xl shadow-xl p-4 flex flex-col gap-2 text-base leading-normal">
      <QuotedText quote={selection.quote} />
      <div className="tw-field">
        <textarea
          ref={ref}
          style={{ minHeight: 70 }}
          placeholder="Your comment on this part…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
      </div>
      {failed && <p className="m-0 text-sm text-[#C1440E]">The comment could not be saved. Please try again.</p>}
      <p className="text-xs text-tw-grey m-0">One comment per click: post each piece of feedback separately.</p>
      <div className="flex items-center gap-2">
        <button type="button" className="tw-btn tw-btn-primary" onClick={post} disabled={!draft.trim() || busy}>
          Post comment
        </button>
        <button type="button" className="tw-btn tw-btn-secondary" onClick={onDone}>
          Cancel
        </button>
        <span className="text-xs text-tw-grey ml-auto">Posting as {alias}</span>
      </div>
    </div>
  );
}

export function FeedbackThread({ classId, groupId, studentId, alias, colorIndex, readOnly, teacherOnly, kind, newestFirst, canTick }: Props) {
  const all = useFeedbackEntries(classId, groupId);
  const ofKind = kind ? all.filter((e) => (kind === "hotseat" ? e.kind === "hotseat" : e.kind !== "hotseat")) : all;
  const filtered = teacherOnly ? ofKind.filter((e) => isTeacherColor(e.colorIndex)) : ofKind;
  const entries = newestFirst ? [...filtered].reverse() : filtered;
  const doneCount = filtered.filter((e) => e.done).length;

  async function setDone(entryId: string, done: boolean) {
    await updateDoc(doc(db, "classes", classId, "groups", groupId, "feedback", entryId), {
      done,
      doneAt: done ? Date.now() : 0,
    });
  }
  const [draft, setDraft] = useState("");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  /** The comment being changed right now (only the author's own comments can be), and its new wording. */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [editBusy, setEditBusy] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  function startEdit(entry: FeedbackEntry) {
    setEditingId(entry.id);
    setEditDraft(entry.text);
    setEditError(null);
  }

  async function saveEdit(entry: FeedbackEntry) {
    const text = editDraft.trim();
    if (!text || editBusy) return;
    if (text === entry.text) {
      setEditingId(null);
      return;
    }
    setEditBusy(true);
    setEditError(null);
    try {
      await updateDoc(doc(db, "classes", classId, "groups", groupId, "feedback", entry.id), {
        text,
        editedAt: Date.now(),
      });
      setEditingId(null);
    } catch (err) {
      console.error(err);
      setEditError("The change could not be saved. If the exercise is closed, comments can no longer be changed.");
    }
    setEditBusy(false);
  }

  async function deleteEntry(entryId: string) {
    try {
      await deleteDoc(doc(db, "classes", classId, "groups", groupId, "feedback", entryId));
    } catch (err) {
      console.error(err);
      setEditError("The comment could not be deleted. If the exercise is closed, comments can no longer be changed.");
    }
  }

  async function post() {
    if (!draft.trim() || !studentId || !alias) return;
    await addDoc(collection(db, "classes", classId, "groups", groupId, "feedback"), {
      studentId,
      alias,
      colorIndex: colorIndex ?? 0,
      text: draft.trim(),
      createdAt: Date.now(),
      ...(kind ? { kind } : {}),
    } as FeedbackDoc);
    setDraft("");
    setSavedAt(new Date());
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-0">
        {canTick && entries.length > 0 && (
          <p className="text-sm text-tw-grey m-0 mb-1">
            Tick a comment when you have dealt with it. <strong>{doneCount} of {entries.length}</strong> done.
          </p>
        )}
        {entries.length === 0 && (
          <p className="text-sm text-tw-grey italic">
            {teacherOnly ? "No comments from your teacher yet." : "No feedback yet."}
          </p>
        )}
        {editError && editingId === null && <p className="m-0 mb-1 text-sm text-[#C1440E]">{editError}</p>}
        {entries.map((entry, i) => (
          <div
            key={entry.id}
            className={`py-4 ${i > 0 ? "border-t border-tw-border" : ""} ${canTick && entry.done ? "opacity-60" : ""}`}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span
                className="w-3.5 h-3.5 rounded-full inline-block"
                style={{ background: colorFor(entry.colorIndex) }}
              />
              <span
                className="font-bold text-sm text-tw-navy"
                style={{ color: isTeacherColor(entry.colorIndex) ? colorFor(entry.colorIndex) : undefined }}
              >
                {entry.alias}
              </span>
              {!readOnly && !!studentId && entry.studentId === studentId && editingId !== entry.id && (
                <span className="ml-auto flex items-center gap-3">
                  <button type="button" className="text-xs text-tw-blue underline" onClick={() => startEdit(entry)}>
                    Edit
                  </button>
                  <ConfirmAction
                    label="Delete"
                    ariaLabel="Delete this comment"
                    question="Delete this comment?"
                    confirmLabel="Yes, delete"
                    onConfirm={() => deleteEntry(entry.id)}
                  />
                </span>
              )}
              {canTick && (
                <label className={`${!readOnly && !!studentId && entry.studentId === studentId && editingId !== entry.id ? "" : "ml-auto "}flex items-center gap-1.5 text-sm text-tw-navy cursor-pointer`}>
                  <input
                    type="checkbox"
                    checked={!!entry.done}
                    onChange={(e) => void setDone(entry.id, e.target.checked)}
                    aria-label="Mark this comment as done"
                  />
                  Done / changed
                </label>
              )}
            </div>
            {entry.quote && <QuotedText quote={entry.quote} />}
            {editingId === entry.id ? (
              <div className="flex flex-col gap-2">
                <textarea
                  className="tw-field"
                  style={{ minHeight: 70 }}
                  value={editDraft}
                  autoFocus
                  onChange={(e) => setEditDraft(e.target.value)}
                />
                {editError && <p className="m-0 text-sm text-[#C1440E]">{editError}</p>}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="tw-btn tw-btn-primary"
                    disabled={!editDraft.trim() || editBusy}
                    onClick={() => saveEdit(entry)}
                  >
                    {editBusy ? "Saving…" : "Save change"}
                  </button>
                  <button type="button" className="tw-btn tw-btn-secondary" disabled={editBusy} onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="m-0 text-[15px] leading-relaxed">
                {entry.text}
                {entry.editedAt && <span className="ml-2 text-xs text-tw-grey">(edited)</span>}
              </p>
            )}
          </div>
        ))}
      </div>
      {!readOnly && (
        <div className="flex flex-col gap-2 border-t border-tw-border pt-4">
          <textarea
            className="tw-field"
            style={{ minHeight: 90 }}
            placeholder="What's working well? What could be clearer?"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-tw-grey">Posting as {alias}</span>
            {savedAt && (
              <span className="text-xs text-tw-green flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8BB31D" strokeWidth="3">
                  <polyline points="4,13 9,18 20,6" />
                </svg>
                Saved
              </span>
            )}
          </div>
          <p className="text-xs text-tw-grey m-0">
            Write only <strong>one</strong> piece of feedback in the box, then click &ldquo;Post Feedback&rdquo;. Post
            each piece of feedback separately, with its own click, before you write the next one.
          </p>
          <button type="button" className="tw-btn tw-btn-primary" onClick={post} disabled={!draft.trim()}>
            Post Feedback
          </button>
        </div>
      )}
    </div>
  );
}
