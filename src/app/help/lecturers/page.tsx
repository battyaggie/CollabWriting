import { GuideShell } from "@/components/GuideShell";
import { lecturerGuide } from "@/content/lecturerGuide";

export const metadata = { title: "Lecturer guide — Collaborative Writing" };

export default function Page() {
  return (
    <GuideShell
      title="Lecturer guide"
      html={lecturerGuide}
      back={{ href: "/teacher/login", label: "← Teacher sign-in" }}
      other={{ href: "/help/students", label: "Student guide" }}
    />
  );
}
