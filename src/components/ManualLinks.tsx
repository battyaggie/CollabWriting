/** Links to the help guides (pages /help/students and /help/lecturers). */
export function ManualLinks({ who }: { who: "student" | "teacher" }) {
  const link = "text-sm text-tw-blue underline";
  return (
    <p className="text-xs text-tw-grey m-0 flex flex-wrap items-center gap-x-3 gap-y-1">
      <span>Instructions:</span>
      <a className={link} href="/help/students">
        Student guide
      </a>
      {who === "teacher" && (
        <a className={link} href="/help/lecturers">
          Lecturer guide
        </a>
      )}
    </p>
  );
}
