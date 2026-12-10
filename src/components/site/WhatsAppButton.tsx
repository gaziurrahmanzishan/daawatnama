import { getPublicSettings, whatsappLink } from "@/lib/settings";

/** Floating "chat with us" button. Shows only when support is turned on at /admin. */
export default async function WhatsAppButton({ bn = true }: { bn?: boolean }) {
  const { support } = await getPublicSettings();
  if (!support?.enabled || !support.whatsapp) return null;
  const href = whatsappLink(support.whatsapp, support.message || (bn ? "আসসালামু আলাইকুম, দাওয়াতনামা নিয়ে জানতে চাই।" : "Hi, I have a question about Daawatnama."));
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label="WhatsApp"
      className="wa-float group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] py-3 pl-3 pr-4 text-sm font-medium text-white shadow-lg shadow-black/20 transition hover:-translate-y-0.5"
    >
      <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current" aria-hidden>
        <path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.3-.7.1a8.8 8.8 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.7 5.8 5.1 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6l-.6-.3Z" />
      </svg>
      <span>{bn ? "সাহায্য দরকার?" : "Need help?"}</span>
    </a>
  );
}
