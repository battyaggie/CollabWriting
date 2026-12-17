"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, doc, getDoc, getDocs, runTransaction, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { normalizeCode } from "@/lib/classCode";
import { fetchOpenExercises, hasSessionFor, type ExerciseRow } from "@/lib/openExercises";
import { plannedGroupFor } from "@/lib/classList";
import { IdentityError, PIN_MAX, claimIdentity, pinProblem } from "@/lib/identity";
import { PrivacyNotice } from "@/components/PrivacyNotice";
import { JoinQrCode } from "@/components/JoinQrCode";
import { ManualLinks } from "@/components/ManualLinks";
import type { ClassDoc, CourseDoc, GroupDoc, StudentSession } from "@/lib/types";

export default function JoinPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  /** Set when the class code leads to several open exercises: the student picks one. */
  const [choices, setChoices] = useState<ExerciseRow[] | null>(null);
  /** The exercise the teacher marked as the latest one (shown with a tag in the list). */
  const [latestId, setLatestId] = useState<string | null>(null);
  /** The class list of the class the code belongs to (first names), or null when the class has none. */
  const [roster, setRoster] = useState<string[] | null>(null);
  /** The student said their name is not on the class list: they type a nickname instead. */
  const [notOnList, setNotOnList] = useState(false);

  // Look up the class list as soon as a code has been typed, so the student can pick their name from it.
  useEffect(() => {
    const typed = normalizeCode(code);
    if (!typed) {
      setRoster(null);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        let courseCode = typed;
        let courseSnap = await getDoc(doc(db, "courses", courseCode));
        if (!courseSnap.exists()) {
          const ex = await getDoc(doc(db, "classes", typed));
          const cid = ex.exists() ? (ex.data() as ClassDoc).courseId : null;
          if (!cid) {
            if (!cancelled) setRoster(null);
            return;
          }
          courseCode = cid;
          courseSnap = await getDoc(doc(db, "courses", courseCode));
        }
        const list = courseSnap.exists() ? (courseSnap.data() as CourseDoc).roster ?? [] : [];
        if (!cancelled) setRoster(list.length > 0 ? list : null);
      } catch {
        if (!cancelled) setRoster(null);
      }
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [code]);

  const pickFromList = roster !== null && !notOnList;

  // Remember the class code and nickname from last time (and accept ?code=BMR in the address).
  useEffect(() => {
    try {
      const last = JSON.parse(localStorage.getItem("tw-last-join") ?? "null") as
        | { code?: string; alias?: string; classId?: string }
        | null;
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("code");
      // Opt-in for Process Lab (?resume=1): if this browser already joined with this code, go straight back
      // to the writing page instead of asking for the PIN again. Without ?resume=1 nothing changes.
      if (params.get("resume") === "1" && fromUrl) {
        const wanted = normalizeCode(fromUrl);
        const target = last?.code === wanted && last.classId ? last.classId : wanted;
        // Only within the same browser tab (sessionStorage): a shared computer or last week's join never resumes.
        if (hasSessionFor(target) && sessionStorage.getItem(`tw-resume-${target}`) === "1") {
          router.replace(`/s/${target}`);
          return;
        }
      }
      if (fromUrl) setCode(fromUrl);
      else if (last?.code) setCode(last.code);
      if (last?.alias) setName(last.alias);
    } catch {
      /* nothing remembered: fine */
    }
  }, [router]);

  /** `chosenId` is set when the student picked one exercise from the list of open ones. */
  async function handleJoin(e: React.FormEvent | null, chosenId?: string) {
    e?.preventDefault();
    setError(null);
    const typedCode = normalizeCode(code);
    let classId = chosenId ?? typedCode;
    const alias = name.trim();
    if (!typedCode) {
      setError("Enter the class code your teacher gave you.");
      return;
    }
    if (!alias) {
      setError(pickFromList ? "Choose your name from the list." : "Enter a nickname.");
      return;
    }
    const pinIssue = pinProblem(pin);
    if (pinIssue) {
      setError(pinIssue);
      return;
    }
    setLoading(true);
    try {
      let classSnap = await getDoc(doc(db, "classes", classId));
      if (!classSnap.exists() && !chosenId) {
        // Not an exercise code: maybe the code of a whole class (e.g. "BMR"). One open exercise: go straight in.
        // Several open exercises: the student chooses (they may be continuing last week's or starting this week's).
        const courseSnap = await getDoc(doc(db, "courses", typedCode));
        if (courseSnap.exists()) {
          const latest = (courseSnap.data() as CourseDoc).activeExerciseId;
          const open = await fetchOpenExercises(typedCode);
          if (open.length === 0) {
            setError(
              latest
                ? "The exercises in this class are closed, so they can no longer be joined."
                : "Your teacher hasn't opened an exercise yet. Please try again in a moment."
            );
            setLoading(false);
            return;
          }
          if (open.length > 1) {
            setLatestId(latest);
            setChoices(open);
            setLoading(false);
            return;
          }
          classId = open[0].id;
          classSnap = await getDoc(doc(db, "classes", classId));
        }
      }
      if (!classSnap.exists()) {
        setError("That class code wasn't found. Double-check it with your teacher.");
        setLoading(false);
        return;
      }
      const classData = classSnap.data() as ClassDoc;
      if (classData.status === "completed") {
        setError("This exercise is closed, so it can no longer be joined.");
        setLoading(false);
        return;
      }

      // Nickname + PIN: the first time this sets the PIN; on another device it brings back the same identity
      // (so the same group and text). The PIN is per class, so it works for every exercise of the class.
      const user = await claimIdentity(classData.courseId ?? classId, alias, pin);
      const studentRef = doc(db, "classes", classId, "students", user.uid);

      // Students may not write to the class record (only the teacher can), so the
      // colour is chosen here: the lowest colour not yet used by anyone in the class.
      // Two students joining at the very same moment could get the same colour.
      const rosterSnap = await getDocs(collection(db, "classes", classId, "students"));
      const used = new Set(rosterSnap.docs.map((d) => (d.data() as { colorIndex?: number }).colorIndex));
      let colorIndex = 0;
      while (used.has(colorIndex)) colorIndex++;

      await runTransaction(db, async (tx) => {
        const existing = await tx.get(studentRef);
        if (existing.exists()) {
          tx.update(studentRef, { alias });
          return;
        }
        tx.set(studentRef, {
          alias,
          colorIndex,
          groupId: null,
          joinedAt: Date.now(),
        });
      });

      // If two students joined at the very same moment and got the same colour, the one who joined
      // later picks another one (before writing anything), so every colour belongs to one student.
      const check = await getDocs(collection(db, "classes", classId, "students"));
      const roster = check.docs.map((d) => ({ id: d.id, ...(d.data() as { colorIndex?: number; joinedAt?: number }) }));
      const me = roster.find((r) => r.id === user.uid);
      if (me) {
        const clash = roster.some(
          (r) =>
            r.id !== user.uid &&
            r.colorIndex === me.colorIndex &&
            ((r.joinedAt ?? 0) < (me.joinedAt ?? 0) || ((r.joinedAt ?? 0) === (me.joinedAt ?? 0) && r.id < user.uid))
        );
        if (clash) {
          const taken = new Set(roster.filter((r) => r.id !== user.uid).map((r) => r.colorIndex));
          let free = 0;
          while (taken.has(free)) free++;
          await updateDoc(studentRef, { colorIndex: free });
        }
      }

      // The teacher may have planned the groups with the class list: a student whose name is in a group
      // goes straight into it. Not being placed is not an error (the teacher places them by hand).
      try {
        const mine = await getDoc(studentRef);
        if (mine.exists() && !(mine.data() as { groupId?: string | null }).groupId) {
          const groupsSnap = await getDocs(collection(db, "classes", classId, "groups"));
          const planned = plannedGroupFor(
            alias,
            groupsSnap.docs.map((d) => ({ id: d.id, plannedNames: (d.data() as GroupDoc).plannedNames }))
          );
          if (planned) await updateDoc(studentRef, { groupId: planned });
        }
      } catch (err) {
        console.error("Placing the student in their planned group failed", err);
      }

      const session: StudentSession = { classId, studentId: user.uid, alias };
      localStorage.setItem(`tw-session-${classId}`, JSON.stringify(session));
      localStorage.setItem("tw-last-join", JSON.stringify({ code: typedCode, alias, classId }));
      try {
        sessionStorage.setItem(`tw-resume-${classId}`, "1");
      } catch {
        /* no session storage: the PIN is simply asked again */
      }
      router.push(`/s/${classId}`);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof IdentityError
          ? err.code === "wrong" && pickFromList && /match/i.test(err.message)
            ? "That PIN doesn't match this name. Check your PIN; if you have forgotten it, or someone else has used your name, ask your teacher to reset the PIN."
            : err.message
          : "Something went wrong joining the class. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-tw-bg relative">
      <div className="w-[480px] max-w-full bg-white border border-tw-grey-light rounded-2xl p-12 flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-display text-sm tracking-wide text-tw-blue">TECHNIKUM WIEN</span>
          <h1 className="font-display text-3xl text-tw-navy m-0">Collaborative Writing</h1>
          <p className="text-[15px] text-tw-grey m-0">Enter the class code your teacher gave you</p>
        </div>
        {choices ? (
          <div className="flex flex-col gap-3">
            <p className="text-[15px] text-tw-navy m-0">
              Several exercises are open in this class. Which one do you want to work on, {name.trim()}?
            </p>
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className="tw-btn tw-btn-secondary flex items-center justify-between gap-3 text-left"
                disabled={loading}
                onClick={() => handleJoin(null, c.id)}
              >
                <span>{c.taskName}</span>
                <span className="text-xs text-tw-grey whitespace-nowrap">
                  {hasSessionFor(c.id) ? "continue" : c.id === latestId ? "latest" : ""}
                </span>
              </button>
            ))}
            {error && <p className="text-sm text-[#C1440E] m-0">{error}</p>}
            <button
              type="button"
              className="text-sm text-tw-grey underline self-start"
              onClick={() => {
                setChoices(null);
                setError(null);
              }}
            >
              Use a different code or nickname
            </button>
          </div>
        ) : (
        <form onSubmit={handleJoin} className="flex flex-col gap-4">
          <div className="tw-field">
            <label htmlFor="tw-code">Class code</label>
            <input
              id="tw-code"
              type="text"
              placeholder="e.g. 3AHITM-04"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="font-mono text-lg tracking-wide text-center"
              autoFocus
            />
          </div>
          {pickFromList ? (
            <div className="tw-field">
              <label htmlFor="tw-name">Your name</label>
              <select
                id="tw-name"
                value={roster!.includes(name) ? name : ""}
                onChange={(e) => setName(e.target.value)}
                className="text-lg"
              >
                <option value="">Choose your name…</option>
                {roster!.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="text-xs text-tw-grey underline self-start bg-transparent border-0 p-0"
                onClick={() => {
                  setNotOnList(true);
                  setName("");
                }}
              >
                My name isn&rsquo;t on the list
              </button>
            </div>
          ) : (
          <div className="tw-field">
            <label htmlFor="tw-name">Your nickname</label>
            <input
              id="tw-name"
              type="text"
              placeholder="e.g. Anna_K, or any nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="username"
            />
            {roster !== null && (
              <button
                type="button"
                className="text-xs text-tw-grey underline self-start bg-transparent border-0 p-0"
                onClick={() => setNotOnList(false)}
              >
                Choose my name from the class list
              </button>
            )}
          </div>
          )}
          <div className="tw-field">
            <label htmlFor="tw-pin">Your PIN</label>
            <input
              id="tw-pin"
              type="password"
              placeholder="at least 4 characters"
              value={pin}
              maxLength={PIN_MAX}
              onChange={(e) => setPin(e.target.value)}
              autoComplete="current-password"
            />
            <span className="text-xs text-tw-grey">
              Choose a PIN you will remember. With the same {pickFromList ? "name" : "nickname"} and PIN you can get back to your text on another
              device, for example at home. Joining for the first time? This sets your PIN, and nobody else can use
              your {pickFromList ? "name" : "nickname"} after that.
            </span>
          </div>
          {error && <p className="text-sm text-[#C1440E] m-0">{error}</p>}
          <button type="submit" className="tw-btn tw-btn-primary" disabled={loading}>
            {loading ? "Joining…" : "Join Session"}
          </button>
        </form>
        )}
        <JoinQrCode />
        <PrivacyNotice classList={pickFromList} />
        <ManualLinks who="student" />
      </div>
      <a
        href="/teacher/login"
        className="absolute left-1/2 bottom-8 -translate-x-1/2 text-[13px] text-tw-grey underline whitespace-nowrap"
      >
        Teaching this class? Start a session
      </a>
    </div>
  );
}
