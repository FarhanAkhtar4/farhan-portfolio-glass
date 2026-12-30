import type { Metadata } from "next";
import WritingIndex from "@/components/WritingIndex";

export const metadata: Metadata = {
  title: "Field Notes — Writing · Farhan Akhtar Makandar",
  description: "Engineering notes on AI agents, MCP guardrails, hybrid cloud-local media pipelines, and pre-edit video linting.",
};

export default function Page() {
  return <WritingIndex />;
}
