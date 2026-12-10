// Writes the Supabase auth email templates to emails/supabase/*.html
// Run: node scripts/build-emails.ts
import fs from "node:fs";
import { renderEmail } from "../src/lib/email/layout.ts";
import { AUTH_TEMPLATES } from "../src/lib/email/templates.ts";

const index: string[] = [];
for (const t of AUTH_TEMPLATES) {
  fs.writeFileSync(`emails/supabase/${t.key}.html`, renderEmail(t.content));
  index.push(`- **${t.name}** → subject: \`${t.subject}\` → file: \`${t.key}.html\``);
}
fs.writeFileSync("emails/supabase/README.md", `# Supabase Auth email templates\n\nPaste each file into Supabase → Auth → Email Templates.\n\n${index.join("\n")}\n`);
console.log("wrote", AUTH_TEMPLATES.length, "templates");
