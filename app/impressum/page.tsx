import fs from "node:fs";
import path from "node:path";
import { markdownToHtml } from "@/lib/markdown";

export const dynamic = "force-static";
export const metadata = { title: "Impressum · Below" };

export default function Page() {
  const file = path.join(process.cwd(), "content/legal/impressum.md");
  const md = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "# Impressum\n\nFollows shortly.";
  return <article className="hero legal" dangerouslySetInnerHTML={{ __html: markdownToHtml(md) }} />;
}
