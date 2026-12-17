"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { collection, doc, getDoc, getDocs, onSnapshot, query, where, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { nameKey, randomPlan } from "@/lib/classList";
import type { ClassDoc, CourseDoc, GroupDoc, StudentDoc } from "@/lib/types";

type Exercise = ClassDoc & { id: string };

/** "group-3" → 3 (groups made by the app are numbered this way). */
function groupNo(id: string): number {
  const m = /^group-(\d+)$/.exec(id);
  return m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
}

/**
 * Plan the groups of one exercise before class, with the class list (first names) of its class.
 * Saving creates the groups with their planned names; a student who joins with one of those names goes
 * straight into their group (see the join page). Students who already joined are placed at once.
 */
export default function PlanGroupsPage() {
  const { classId } = useParams<{ classId: string }>();
  const router = useRouter();
  const [classData, setClassData] = useState<Exercise | null | undefined>(undefined);
  const [roster, setRoster] = useState<string[]>([]);
  const [others, setOthers] = useState<Exercise[]>([]);
  const [groupCount, setGroupCount] = useState(1);
  /** name → group number (1-based), 0 = not in a group */
  const [plan, setPlan] = useState<Record<string, number>>({});
  const [loaded, setLoaded] = useState(false);
  const [copyFrom, setCopyFrom] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "classes", classId), (snap) => {
      setClassData(snap.exists() ? { id: snap.id, ...(snap.data() as ClassDoc) } : null);
    });
    return () => unsub();
  }, [classId]);

  // Load the class list, the groups already planned and the other exercises of the class, once.
  useEffect(() => {
    if (!classData || loaded) return;
    (async () => {
      const courseId = classData.courseId;
      const list = courseId ? ((await getDoc(doc(db, "courses", courseId))).data() as CourseDoc | undefined)?.roster ?? [] : [];
      const gSnap = await getDocs(collection(db, "classes", classId, "groups"));
      const gs = gSnap.docs.map((d) => ({ id: d.id, ...(d.data() as GroupDoc) })).sort((a, b) => groupNo(a.id) - groupNo(b.id));
      const initial: Record<string, number> = {};
      list.forEach((n) => (initial[n] = 0));
      gs.forEach((g, i) =>
        (g.plannedNames ?? []).forEach((pn) => {
          const match = list.find((n) => nameKey(n) === nameKey(pn));
          if (match) initial[match] = i + 1;
        })
      );
      setRoster(list);
      setPlan(initial);
      setGroupCount(gs.length > 0 ? gs.length : Math.max(1, Math.ceil(list.length / Math.max(1, classData.targetGroupSize))));
      if (courseId) {
        const ex = await getDocs(query(collection(db, "classes"), where("courseId", "==", courseId)));
        setOthers(
          ex.docs
            .map((d) => ({ id: d.id, ...(d.data() as ClassDoc) }))
            .filter((e) => e.id !== classId)
            .sort((a, b) => b.createdAt - a.createdAt)
        );
      }
      setLoaded(true);
    })().catch((err) => {
      console.error(err);
      setError("The class list could not be loaded. Please reload the page.");
    });
  }, [classData, classId, loaded]);

  const sizes = useMemo(() => {
    const s = Array.from({ length: groupCount + 1 }, () => 0);
    Object.values(plan).forEach((g) => {
      if (g >= 0 && g <= groupCount) s[g]++;
    });
    return s;
  }, [plan, groupCount]);

  function fillRandomly() {
    const r = randomPlan(roster, groupCount);
    const next: Record<string, number> = {};
    roster.forEach((n) => (next[n] = r[n] + 1));
    setPlan(next);
    setMessage(null);
  }

  /** Same groups as in another exercise: matched by name (the students joined there with their name from the list). */
  async function copyGroups() {
    if (!copyFrom) return;
    setError(null);
    const [sSnap, gSnap] = await Promise.all([
      getDocs(collection(db, "classes", copyFrom, "students")),
      getDocs(collection(db, "classes", copyFrom, "groups")),
    ]);
    const order = gSnap.docs.map((d) => d.id).sort((a, b) => groupNo(a) - groupNo(b));
    const byName = new Map<string, number>();
    sSnap.docs.forEach((d) => {
      const s = d.data() as StudentDoc;
      if (s.groupId && order.includes(s.groupId)) byName.set(nameKey(s.alias), order.indexOf(s.groupId) + 1);
    });
    // Groups planned there for people who never joined count too.
    gSnap.docs.forEach((d) =>
      ((d.data() as GroupDoc).plannedNames ?? []).forEach((n) => {
        if (!byName.has(nameKey(n))) byName.set(nameKey(n), order.indexOf(d.id) + 1);
      })
    );
    const next: Record<string, number> = {};
    let found = 0;
    roster.forEach((n) => {
      const g = byName.get(nameKey(n)) ?? 0;
      if (g > 0) found++;
      next[n] = g;
    });
    const count = Math.max(1, order.length);
    setGroupCount(count);
    setPlan(next);
    setMessage(
      `${found} of ${roster.length} names were found in that exercise and put in the same group number.` +
        (found < roster.length ? " The others are not in a group yet." : "")
    );
  }

  async function save() {
    if (!classData) return;
    setBusy(true);
    setError(null);
    try {
      const [sSnap, gSnap] = await Promise.all([
        getDocs(collection(db, "classes", classId, "students")),
        getDocs(collection(db, "classes", classId, "groups")),
      ]);
      const students = sSnap.docs.map((d) => ({ id: d.id, ...(d.data() as StudentDoc) }));
      const existing = new Map(gSnap.docs.map((d) => [d.id, d.data() as GroupDoc]));
      const batch = writeBatch(db);
      const now = Date.now();
      for (let i = 1; i <= groupCount; i++) {
        const gid = `group-${i}`;
        const names = roster.filter((n) => plan[n] === i);
        if (existing.has(gid)) {
          batch.update(doc(db, "classes", classId, "groups", gid), { plannedNames: names });
        } else {
          batch.set(doc(db, "classes", classId, "groups", gid), {
            name: `Group ${i}`,
            memberIds: [],
            createdAt: now + i,
            plannedNames: names,
          } as GroupDoc);
        }
      }
      // Groups beyond the new number: emptied of planned names; deleted if nobody is in them yet.
      existing.forEach((_, gid) => {
        if (groupNo(gid) <= groupCount) return;
        const occupied = students.some((s) => s.groupId === gid);
        if (occupied) batch.update(doc(db, "classes", classId, "groups", gid), { plannedNames: [] });
        else batch.delete(doc(db, "classes", classId, "groups", gid));
      });
      // Students who already joined with a name from the list move to their planned group.
      let moved = 0;
      students.forEach((s) => {
        const name = roster.find((n) => nameKey(n) === nameKey(s.alias));
        if (!name) return;
        const target = plan[name] > 0 ? `group-${plan[name]}` : null;
        if (target && s.groupId !== target) {
          batch.update(doc(db, "classes", classId, "students", s.id), { groupId: target });
          moved++;
        }
      });
      if (classData.status === "waiting") batch.update(doc(db, "classes", classId), { status: "grouped" });
      await batch.commit();
      if (moved > 0) console.info(`${moved} students who had already joined were placed in their planned group.`);
      router.push(`/teacher/classes/${classId}/assign-groups`);
    } catch (err) {
      console.error(err);
      setError("The groups could not be saved. Please try again.");
      setBusy(false);
    }
  }

  if (classData === undefined || (classData && !loaded && !error)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tw-bg">
        <p className="text-tw-grey">Loading&hellip;</p>
      </div>
    );
  }
  if (classData === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-tw-bg">
        <p className="text-tw-grey">This exercise wasn&rsquo;t found.</p>
      </div>
    );
  }

  const started = classData.status === "live" || classData.status === "completed";
  const back = classData.status === "waiting" ? "waiting-room" : started ? "dashboard" : "assign-groups";

  return (
    <div className="min-h-screen bg-tw-bg">
      <div className="max-w-5xl mx-auto px-6 py-10 flex flex-col gap-6">
        <a href={`/teacher/classes/${classId}/${back}`} className="text-sm text-tw-blue no-underline">
          &larr; Back
        </a>
        <div>
          <h1 className="font-display text-2xl text-tw-navy m-0">Plan groups &mdash; {classData.className}</h1>
          <p className="text-sm text-tw-grey m-0">{classData.taskName}</p>
        </div>

        {roster.length === 0 ? (
          <p className="text-sm text-tw-navy bg-white border border-tw-grey-light rounded-xl p-5 m-0">
            This class has no class list yet. Add one on the{" "}
            <a href={classData.courseId ? `/teacher/courses/${classData.courseId}` : "/teacher/classes"}>class page</a>, then
            come back here.
          </p>
        ) : started ? (
          <p className="text-sm text-tw-navy bg-white border border-tw-grey-light rounded-xl p-5 m-0">
            This exercise has already started, so its groups can no longer be planned here. Move students between groups
            on the dashboard.
          </p>
        ) : (
          <>
            <p className="text-sm text-tw-grey m-0">
              Put each name in a group and press <b>Save groups</b>. When a student joins and picks their name, they go
              straight into their group and see their group mates; the writing starts when you press <b>Start Session</b>.
              Anyone you leave out, or who types a nickname instead, waits until you place them.
            </p>

            <div className="bg-white border border-tw-grey-light rounded-xl p-5 flex flex-wrap items-end gap-4">
              <div className="tw-field w-36">
                <label htmlFor="groupCount">Number of groups</label>
                <select
                  id="groupCount"
                  value={groupCount}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setGroupCount(n);
                    setPlan((p) => Object.fromEntries(Object.entries(p).map(([k, g]) => [k, g > n ? 0 : g])));
                  }}
                >
                  {Array.from({ length: Math.max(30, groupCount) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className="tw-btn tw-btn-secondary" onClick={fillRandomly}>
                Fill groups randomly
              </button>
              {others.length > 0 && (
                <div className="flex items-end gap-2">
                  <div className="tw-field">
                    <label htmlFor="copyFrom">Same groups as in</label>
                    <select id="copyFrom" value={copyFrom} onChange={(e) => setCopyFrom(e.target.value)}>
                      <option value="">choose an exercise…</option>
                      {others.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.taskName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button type="button" className="tw-btn tw-btn-secondary" disabled={!copyFrom} onClick={copyGroups}>
                    Copy
                  </button>
                </div>
              )}
            </div>
            {message && <p className="text-sm text-tw-navy m-0">{message}</p>}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Array.from({ length: groupCount }, (_, i) => i + 1).map((g) => (
                <div key={g} className="bg-white border border-tw-grey-light rounded-xl p-4 flex flex-col gap-2">
                  <h2 className="font-display text-base text-tw-navy m-0">
                    Group {g} <span className="text-sm text-tw-grey font-normal">({sizes[g]})</span>
                  </h2>
                  {roster
                    .filter((n) => plan[n] === g)
                    .map((n) => (
                      <NameRow key={n} name={n} value={g} groupCount={groupCount} onChange={(v) => setPlan((p) => ({ ...p, [n]: v }))} />
                    ))}
                  {sizes[g] === 0 && <p className="text-sm text-tw-grey italic m-0">Nobody yet</p>}
                </div>
              ))}
            </div>

            {sizes[0] > 0 && (
              <div className="bg-white border border-tw-grey-light rounded-xl p-4 flex flex-col gap-2">
                <h2 className="font-display text-base text-tw-navy m-0">Not in a group ({sizes[0]})</h2>
                {roster
                  .filter((n) => !plan[n])
                  .map((n) => (
                    <NameRow key={n} name={n} value={0} groupCount={groupCount} onChange={(v) => setPlan((p) => ({ ...p, [n]: v }))} />
                  ))}
              </div>
            )}

            {error && <p className="text-sm text-[#C1440E] m-0">{error}</p>}
            <button type="button" className="tw-btn tw-btn-primary self-start" disabled={busy} onClick={save}>
              {busy ? "Saving…" : "Save groups"}
            </button>
          </>
        )}
        {error && roster.length === 0 && <p className="text-sm text-[#C1440E] m-0">{error}</p>}
      </div>
    </div>
  );
}

function NameRow({ name, value, groupCount, onChange }: { name: string; value: number; groupCount: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-tw-navy">{name}</span>
      <select
        className="text-sm border border-tw-grey-light rounded-md px-2 py-1"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`Group for ${name}`}
      >
        <option value={0}>No group</option>
        {Array.from({ length: groupCount }, (_, i) => i + 1).map((g) => (
          <option key={g} value={g}>
            Group {g}
          </option>
        ))}
      </select>
    </div>
  );
}
