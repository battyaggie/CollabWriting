const base = "/manuals/Collaborative_Writing_";

/** Links to the PDF manuals (files in public/manuals; replace them there to update). */
export function ManualLinks({ who }: { who: "student" | "teacher" }) {
  const link = "text-sm text-tw-blue underline";
  return (
    <p className="text-xs text-tw-grey m-0 flex flex-wrap items-center gap-x-3 gap-y-1">
      <span>Instructions (PDF):</span>
      <a className={link} href={`${base}Student_Manual.pdf`} target="_blank" rel="noopener noreferrer">
        Student manual
      </a>
      {who === "teacher" && (
        <a className={link} href={`${base}Lecturer_Manual.pdf`} target="_blank" rel="noopener noreferrer">
          Lecturer manual
        </a>
      )}
    </p>
  );
}
