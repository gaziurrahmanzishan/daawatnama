/* Email-safe HTML layout for every Daawatnama email (table layout, inline styles). */

export const ASSET_BASE = "https://daawatnama.vercel.app";

const C = {
  page: "#f3ead9",
  card: "#fffdf8",
  ink: "#1d1b16",
  soft: "#5a554b",
  muted: "#8a8273",
  sindoor: "#c2361f",
  turmeric: "#e9a826",
  indigo: "#1f2a5a",
  line: "#ead9bd",
};

const BN = "'Ador Noirrit','Noto Sans Bengali','Kohinoor Bangla',Vrinda,sans-serif";
const EN = "Georgia,'Times New Roman',serif";
const SANS = "'Ador Noirrit','Noto Sans Bengali',Segoe UI,Roboto,Helvetica,Arial,sans-serif";

export type EmailRow = { label: string; value: string };

export type EmailContent = {
  /** Hidden preview text shown by inbox lists. */
  preheader: string;
  eyebrow?: string;
  titleBn: string;
  titleEn?: string;
  greeting?: string;
  bodyBn: string; // may contain simple HTML
  bodyEn?: string;
  button?: { label: string; url: string };
  code?: string; // one-time code
  rows?: EmailRow[];
  note?: string; // small print under the button
  showLinkFallback?: boolean;
  tone?: "default" | "success" | "warning";
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function renderEmail(c: EmailContent, base = ASSET_BASE): string {
  const badge = c.tone === "success" ? "#23533f" : c.tone === "warning" ? "#b7791f" : C.sindoor;
  const button = c.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:28px auto 8px">
        <tr><td align="center" bgcolor="${C.sindoor}" style="border-radius:999px;background:${C.sindoor};box-shadow:0 6px 16px rgba(194,54,31,.28)">
          <a href="${c.button.url}" target="_blank" style="display:inline-block;padding:15px 38px;font-family:${SANS};font-size:16px;font-weight:600;color:#fffdf8;text-decoration:none;border-radius:999px">${c.button.label}</a>
        </td></tr></table>`
    : "";
  const code = c.code
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:24px auto 6px">
        <tr><td style="border:2px dashed ${C.turmeric};border-radius:16px;background:#fdf6e3;padding:16px 30px;font-family:'Courier New',monospace;font-size:32px;letter-spacing:10px;font-weight:700;color:${C.ink}">${c.code}</td></tr></table>`
    : "";
  const rows = c.rows?.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 4px;border:1px solid ${C.line};border-radius:14px;border-collapse:separate;overflow:hidden">
        ${c.rows
          .map(
            (r, i) => `<tr><td style="padding:12px 16px;font-family:${SANS};font-size:13px;color:${C.muted};${i ? `border-top:1px solid ${C.line};` : ""}width:42%">${r.label}</td>
              <td style="padding:12px 16px;font-family:${SANS};font-size:14px;color:${C.ink};font-weight:600;${i ? `border-top:1px solid ${C.line};` : ""}">${r.value}</td></tr>`,
          )
          .join("")}
      </table>`
    : "";
  const fallback = c.showLinkFallback && c.button
    ? `<p style="margin:18px 0 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};text-align:center">বাটন কাজ না করলে এই লিংকটি ব্রাউজারে খুলুন · If the button doesn't work, open this link:<br><a href="${c.button.url}" style="color:${C.sindoor};word-break:break-all">${c.button.url}</a></p>`
    : "";

  return `<!DOCTYPE html>
<html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"><style>@font-face{font-family:'Ador Noirrit';font-weight:400;src:url(${ASSET_BASE}/fonts/AdorNoirrit-Regular.woff2) format('woff2')}@font-face{font-family:'Ador Noirrit';font-weight:700;src:url(${ASSET_BASE}/fonts/AdorNoirrit-Bold.woff2) format('woff2')}</style>
<title>${esc(c.titleBn)}</title></head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(c.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background:${C.page}">
<tr><td align="center" style="padding:32px 14px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px">
    <tr><td align="center" style="padding:0 0 22px">
      <a href="${base}" target="_blank"><img src="${base}/email/logo.png" width="200" alt="দাওয়াতনামা · Daawatnama" style="display:block;width:200px;height:auto;border:0"></a>
    </td></tr>
    <tr><td style="background:${C.card};border:1px solid ${C.line};border-radius:24px;padding:10px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1.5px dashed rgba(31,42,90,.28);border-radius:18px">
        <tr><td style="height:6px;line-height:6px;font-size:0;border-radius:18px 18px 0 0;background:${C.sindoor};background-image:linear-gradient(90deg,${C.sindoor},${C.turmeric},${C.sindoor})">&nbsp;</td></tr>
        <tr><td style="padding:34px 34px 30px" class="pad">
          ${c.eyebrow ? `<p style="margin:0 0 10px;text-align:center"><span style="display:inline-block;padding:5px 14px;border-radius:999px;background:${badge}14;border:1px solid ${badge}40;font-family:${SANS};font-size:12px;color:${badge}">${c.eyebrow}</span></p>` : ""}
          <h1 style="margin:6px 0 0;text-align:center;font-family:${BN};font-size:28px;line-height:1.35;font-weight:700;color:${C.ink}">${c.titleBn}</h1>
          ${c.titleEn ? `<p style="margin:6px 0 0;text-align:center;font-family:${EN};font-style:italic;font-size:16px;color:${C.soft}">${c.titleEn}</p>` : ""}
          <p style="margin:18px 0 0;text-align:center;font-size:0;line-height:0"><img src="${base}/email/divider.png" width="200" alt="" style="width:200px;height:auto;border:0"></p>
          ${c.greeting ? `<p style="margin:22px 0 0;font-family:${BN};font-size:17px;color:${C.ink}">${c.greeting}</p>` : ""}
          <p style="margin:${c.greeting ? "10px" : "22px"} 0 0;font-family:${BN};font-size:16px;line-height:1.8;color:${C.ink}">${c.bodyBn}</p>
          ${c.bodyEn ? `<p style="margin:12px 0 0;font-family:${EN};font-size:14px;line-height:1.7;color:${C.soft}">${c.bodyEn}</p>` : ""}
          ${code}${rows}${button}
          ${c.note ? `<p style="margin:14px 0 0;text-align:center;font-family:${SANS};font-size:13px;line-height:1.6;color:${C.muted}">${c.note}</p>` : ""}
          ${fallback}
        </td></tr>
      </table>
    </td></tr>
    <tr><td align="center" style="padding:26px 20px 0;font-family:${SANS};font-size:12px;line-height:1.7;color:${C.muted}">
      <p style="margin:0">দাওয়াতনামা · বিয়ে, হলুদ, ওয়ালিমা ও জন্মদিনের অ্যানিমেটেড ডিজিটাল দাওয়াত</p>
      <p style="margin:4px 0 0"><a href="${base}" style="color:${C.sindoor};text-decoration:none">daawatnama.vercel.app</a> · <a href="${base}/dashboard" style="color:${C.sindoor};text-decoration:none">ড্যাশবোর্ড</a> · <a href="${base}/#faq" style="color:${C.sindoor};text-decoration:none">সাহায্য</a></p>
      <p style="margin:10px 0 0;color:#a69f90">আপনি দাওয়াতনামায় অ্যাকাউন্ট থাকায় এই ইমেইল পেয়েছেন। · You received this because you have a Daawatnama account.</p>
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}
