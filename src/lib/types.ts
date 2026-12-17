export type ClassStatus = "waiting" | "grouped" | "live" | "completed";

/**
 * A class that meets regularly (e.g. "BMR"). Students always use the same code; the teacher opens
 * one writing exercise per week inside it. Each exercise is a ClassDoc whose `courseId` is this code.
 */
export interface CourseDoc {
  courseCode: string; // also the Firestore document id
  teacherId: string;
  semester: string;
  className: string;
  /** default group size for new exercises */
  targetGroupSize: number;
  /** the exercise students join when they enter the class code */
  activeExerciseId: string | null;
  createdAt: number;
  /**
   * The class list: first names the teacher pasted in (one per class member, no other personal data).
   * Students pick their name from it when joining, and the teacher plans groups with it before class.
   */
  roster?: string[];
  /** Other teachers who may run this class (e.g. a substitute). Changed only by /api/co-teachers. */
  coTeacherIds?: string[];
  /** Their addresses, in the same order, for showing on the class page. */
  coTeacherEmails?: string[];
}

export interface ClassDoc {
  classCode: string; // also the Firestore document id
  /** The class (CourseDoc) this exercise belongs to; missing on single sessions made before classes existed. */
  courseId?: string | null;
  /** The owner. Exercises a co-teacher creates still belong to the class's owner. */
  teacherId: string;
  /** Copied from the class (CourseDoc.coTeacherIds), because the security rules check the exercise. */
  coTeacherIds?: string[];
  semester: string; // e.g. "WS 2026/27"
  className: string; // e.g. "3AHITM"
  taskName: string; // e.g. "Writing an Email"
  targetGroupSize: number;
  status: ClassStatus;
  hotSeatGroupId: string | null;
  nextColorIndex: number;
  createdAt: number;
}

export interface StudentDoc {
  alias: string;
  colorIndex: number;
  groupId: string | null;
  joinedAt: number;
}

export interface GroupDoc {
  name: string; // e.g. "Group 1"
  memberIds: string[];
  createdAt: number;
  /** The group whose writing this group reviews and gives feedback on (set by the teacher). */
  reviewsGroupId?: string | null;
  /** A copy of this group's text taken when another group was first linked to review it. */
  original?: OriginalText;
  /**
   * Names from the class list that the teacher put in this group before class (see src/lib/classList.ts).
   * A student who joins with one of these names goes straight into this group.
   */
  plannedNames?: string[];
}

export interface OriginalText {
  takenAt: number;
  /** One entry per paragraph (an array of arrays is not allowed in Firestore, hence the wrapper object). */
  paragraphs: { segments: Segment[] }[];
}

/** A stretch of text written by one student. A paragraph is a list of these. */
export interface Segment {
  studentId: string;
  alias: string;
  colorIndex: number;
  text: string;
  /** Set (only ever to true) when the teacher deleted this text: it stays visible, struck through. */
  struck?: boolean;
  /** Colour of who deleted it, set only when the teacher deleted it (shown in the teacher's red instead of the writer's colour). */
  struckBy?: number;
}

export interface RunDoc {
  /** Who started this paragraph (used as the author of text with no segments, e.g. older documents). */
  studentId: string;
  alias: string;
  colorIndex: number;
  /** The whole paragraph as plain text (always kept in sync with `segments`). */
  text: string;
  /** Who wrote which part of the paragraph. Missing on older documents. */
  segments?: Segment[];
  order: number;
  updatedAt: number;
}

/** Where a piece of feedback came from: the assigned group review, or the whole-class hot seat. Missing on older entries. */
export type FeedbackKind = "peer" | "hotseat";

export interface FeedbackDoc {
  studentId: string;
  alias: string;
  colorIndex: number;
  text: string;
  createdAt: number;
  /** "peer" = feedback to the assigned group, "hotseat" = feedback to the group on the projector. Missing on older entries. */
  kind?: FeedbackKind;
  /** Set when the comment is about a highlighted part of the text: the highlighted words... */
  quote?: string;
  /** ...and where they were in the text (character positions) when the comment was made. */
  start?: number;
  end?: number;
  /** Ticked by the group the comment is about when they have dealt with it (done / accepted / changed). */
  done?: boolean;
  doneAt?: number;
  /** Set when the author changed the wording of their comment afterwards (shown as "edited"). */
  editedAt?: number;
}

export interface StudentSession {
  classId: string;
  studentId: string;
  alias: string;
}
