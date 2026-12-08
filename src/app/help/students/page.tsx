import { GuideShell } from "@/components/GuideShell";
import { studentGuide } from "@/content/studentGuide";

export const metadata = { title: "Student guide — Collaborative Writing" };

export default function Page() {
  return <GuideShell title="Student guide" html={studentGuide} back={{ href: "/join", label: "← Join a class" }} />;
}
