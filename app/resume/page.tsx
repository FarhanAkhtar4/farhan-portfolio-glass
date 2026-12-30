import type { Metadata } from "next";
import ResumeHub from "@/components/ResumeHub";

export const metadata: Metadata = {
  title: "Resume · Farhan Akhtar Makandar",
  description: "Interactive resume of Farhan Akhtar Makandar — AI/ML & Python Software Engineer, Bengaluru. Downloadable PDF.",
};

export default function Page() {
  return <ResumeHub />;
}
