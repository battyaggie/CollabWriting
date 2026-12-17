// Co-teachers of a class (Vercel version): another approved teacher who may run the class from their own account,
// for example a substitute while the owner is ill. The owner stays the owner: every exercise keeps their teacherId,
// so they see all work for grading, and only they can delete things or change who co-teaches.
//
// The list lives on the class (courses/{courseId}.coTeacherIds, with coTeacherEmails for display) and is copied
// onto each of its exercises (classes/{id}.coTeacherIds), because the security rules check the exercise.
// Only this route changes those fields: firestore.rules lets no browser touch them except the owner when creating.
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminServices } from "@/lib/serverFirebase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (status: number, code: string, message: string) => NextResponse.json({ code, message }, { status });
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function POST(req: Request) {
  if (process.env.NEXT_PUBLIC_BACKEND === "local") return reply(404, "unavailable", "Not available.");
  const svc = adminServices();
  if (!svc) return reply(503, "unavailable", "Not set up on this server: FIREBASE_SERVICE_ACCOUNT is needed.");
  const { auth, db } = svc;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return reply(400, "invalid", "Bad request.");
  }
  let caller;
  try {
    caller = await auth.verifyIdToken(text(body.idToken));
  } catch {
    return reply(401, "unauthenticated", "Please sign in again.");
  }

  const courseId = text(body.courseId);
  if (!courseId || courseId.length > 200 || courseId.includes("/")) return reply(400, "invalid", "Unknown class.");
  const courseRef = db.doc(`courses/${courseId}`);
  const course = (await courseRef.get()).data();
  if (!course) return reply(404, "not-found", "This class wasn't found.");
  if (course.teacherId !== caller.uid) return reply(403, "denied", "Only the teacher who created this class can change its co-teachers.");

  const email = text(body.email).toLowerCase();
  if (!email) return reply(400, "invalid", "Enter an email address.");
  if (email === (caller.email ?? "").toLowerCase()) return reply(400, "invalid", "That is your own address.");

  let uid: string;
  if (body.action === "add") {
    // Only approved teachers: they can sign in to the teacher pages, and the admin page decides who that is.
    if (!(await db.doc(`teacherAllowlist/${email}`).get()).exists) {
      return reply(404, "not-approved", `${email} has no teacher account on this app yet. An administrator approves it on the Teacher accounts page first.`);
    }
    try {
      uid = (await auth.getUserByEmail(email)).uid;
    } catch {
      return reply(404, "not-approved", `${email} has no teacher account on this app yet. An administrator approves it on the Teacher accounts page first.`);
    }
  } else if (body.action === "remove") {
    const emails: string[] = course.coTeacherEmails ?? [];
    const ids: string[] = course.coTeacherIds ?? [];
    const i = emails.indexOf(email);
    if (i < 0) return NextResponse.json({ ok: true });
    uid = ids[i];
  } else {
    return reply(400, "invalid", "Unknown action.");
  }

  const change = body.action === "add" ? FieldValue.arrayUnion : FieldValue.arrayRemove;
  const exercises = await db.collection("classes").where("courseId", "==", courseId).get();
  const refs = exercises.docs.map((d) => d.ref);
  // The class first (it decides who may create new exercises), then its exercises in batches.
  await courseRef.update({ coTeacherIds: change(uid), coTeacherEmails: change(email) });
  for (let i = 0; i < refs.length; i += 400) {
    const batch = db.batch();
    refs.slice(i, i + 400).forEach((r) => batch.update(r, { coTeacherIds: change(uid) }));
    await batch.commit();
  }
  return NextResponse.json({ ok: true });
}
