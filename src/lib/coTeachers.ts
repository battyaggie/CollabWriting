"use client";

import { auth } from "@/lib/firebase";

/** Adds or removes a co-teacher of a class (see src/app/api/co-teachers/route.ts). Throws with a readable message. */
async function call(action: "add" | "remove", courseId: string, email: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in again.");
  let res: Response;
  try {
    res = await fetch("/api/co-teachers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, courseId, email, idToken: await user.getIdToken() }),
    });
  } catch {
    throw new Error("Could not reach the server. Please try again.");
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Something went wrong.");
  }
}

export const addCoTeacher = (courseId: string, email: string) => call("add", courseId, email);
export const removeCoTeacher = (courseId: string, email: string) => call("remove", courseId, email);
