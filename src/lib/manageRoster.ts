import { collection, deleteDoc, doc, getDocs, updateDoc, writeBatch, type DocumentReference } from "firebase/firestore";
import { db } from "./firebase";
import type { ClassDoc, GroupDoc } from "./types";

/**
 * Takes one student out of the exercise (for example a duplicate). Their writing and feedback stay in the
 * text (it keeps their nickname and colour); only their place in the list of students goes. If the same
 * person joins again with their nickname and PIN, they simply appear again as a new student without a group.
 */
export async function removeStudent(classId: string, studentId: string) {
  await deleteDoc(doc(db, "classes", classId, "students", studentId));
}

/**
 * Deletes one group. Meant for groups without students: any text or feedback still stored in the group is deleted
 * with it, groups that were giving feedback to it are unlinked, and the hot seat is switched off if it was on this group.
 * Firestore does not delete sub-collections by itself, so the text and feedback go first and the group itself last.
 */
export async function deleteGroup(classId: string, group: { id: string }, allGroups: (GroupDoc & { id: string })[], classData: ClassDoc) {
  const groupRef = doc(db, "classes", classId, "groups", group.id);
  const runs = await getDocs(collection(groupRef, "runs"));
  const feedback = await getDocs(collection(groupRef, "feedback"));
  const refs: DocumentReference[] = [...runs.docs.map((d) => d.ref), ...feedback.docs.map((d) => d.ref)];
  for (let i = 0; i < refs.length; i += 100) {
    const batch = writeBatch(db);
    refs.slice(i, i + 100).forEach((r) => batch.delete(r));
    await batch.commit();
  }
  // Nobody should be left pointing at a group that no longer exists.
  const batch = writeBatch(db);
  allGroups
    .filter((g) => g.id !== group.id && g.reviewsGroupId === group.id)
    .forEach((g) => batch.update(doc(db, "classes", classId, "groups", g.id), { reviewsGroupId: null }));
  await batch.commit();
  if (classData.hotSeatGroupId === group.id) await updateDoc(doc(db, "classes", classId), { hotSeatGroupId: null });
  await deleteDoc(groupRef);
}
