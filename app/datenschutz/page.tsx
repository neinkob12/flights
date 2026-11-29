import fs from "node:fs";
import path from "node:path";
import { markdownToHtml } from "@/lib/markdown";

export const dynamic = "force-static";
export const metadata = { title: "Datenschutz · Below" };

export default function Page() {
  const file = path.join(process.cwd(), "content/legal/datenschutz.md");
  const md = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "# Datenschutz\n\nFollows shortly.";
  return <article className="hero legal" dangerouslySetInnerHTML={{ __html: markdownToHtml(md) }} />;
}
