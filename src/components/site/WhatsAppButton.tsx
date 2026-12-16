import WhatsAppFloat from "./WhatsAppFloat";
import { getPublicSettings, whatsappLink } from "@/lib/settings";

/** Floating "chat with us" button. Shows only when support is turned on at /admin. */
export default async function WhatsAppButton({ bn = true }: { bn?: boolean }) {
  const { support } = await getPublicSettings();
  if (!support?.enabled || !support.whatsapp) return null;
  const href = whatsappLink(support.whatsapp, support.message || (bn ? "আসসালামু আলাইকুম, দাওয়াতনামা নিয়ে জানতে চাই।" : "Hi, I have a question about Daawatnama."));
  return <WhatsAppFloat href={href} bn={bn} />;
}
