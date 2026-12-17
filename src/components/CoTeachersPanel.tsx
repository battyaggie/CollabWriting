"use client";

import { useState } from "react";
import { addCoTeacher, removeCoTeacher } from "@/lib/coTeachers";

/**
 * On a class page, for the teacher who created the class: other teachers who may run it from their own account
 * (for example a substitute). They see the class in their list and can do everything except delete things or
 * change this list. The owner keeps seeing all work, including exercises a co-teacher creates.
 */
export function CoTeachersPanel({ courseId, emails }: { courseId: string; emails: string[] }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(job: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await job();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
    setBusy(false);
  }

  return (
    <div className="bg-white border border-tw-grey-light rounded-xl p-6 flex flex-col gap-3">
      <h2 className="font-display text-lg text-tw-navy m-0">Co-teachers</h2>
      <p className="text-sm text-tw-grey m-0">
        Let another teacher run this class from their own account, for example a substitute when you are ill. They
        see the class in their list and can start and run exercises, assign groups and give feedback. You keep seeing
        everything for grading. Only you can delete exercises or the class, and change this list. The other teacher
        needs a teacher account on this app first.
      </p>
      {emails.length > 0 && (
        <ul className="m-0 p-0 list-none flex flex-col gap-2">
          {emails.map((e) => (
            <li key={e} className="flex items-center justify-between gap-4 text-sm text-tw-navy">
              <span className="font-mono">{e}</span>
              <button
                type="button"
                className="text-sm text-tw-grey underline"
                disabled={busy}
                onClick={() => run(() => removeCoTeacher(courseId, e))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex gap-3 items-end"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (!email.trim()) return;
          run(async () => {
            await addCoTeacher(courseId, email.trim());
            setEmail("");
          });
        }}
      >
        <div className="tw-field flex-1">
          <label htmlFor="coTeacherEmail">Email address of the other teacher</label>
          <input
            id="coTeacherEmail"
            type="email"
            placeholder="colleague@technikum-wien.at"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button type="submit" className="tw-btn tw-btn-primary" disabled={busy || !email.trim()}>
          {busy ? "Saving…" : "Add co-teacher"}
        </button>
      </form>
      {error && <p className="text-sm text-[#C1440E] m-0">{error}</p>}
    </div>
  );
}
