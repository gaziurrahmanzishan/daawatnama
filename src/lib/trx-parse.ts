export type Receipt = { trx: string; amount?: number; sender?: string; raw?: string };

const TRX_LABEL = /(?:Tr(?:x|ans(?:action)?)|Txn)\s*ID\s*[:#-]?\s*([A-Z0-9]{8,12})/gi;
const AMOUNT = /(?:Tk|BDT|৳)\s*\.?\s*([\d,]+(?:\.\d+)?)/i;
const SENDER = /(?:from|sender)\s*:?\s*(\+?8?8?01\d{9})/i;
/** A bare TrxID on a line: 8–12 letters/digits with at least one letter and one digit. */
const BARE = /\b(?=[A-Z0-9]*[A-Z])(?=[A-Z0-9]*\d)[A-Z0-9]{8,12}\b/;

/**
 * Reads TrxIDs from what the admin pastes: whole bKash/Nagad SMS ("You have received Tk 1,290.00
 * from 01XXXXXXXXX ... TrxID ABC1D2E3F4 at ...") or simple lines like "ABC1D2E3F4 1290".
 */
export function parseReceipts(text: string): Receipt[] {
  const out = new Map<string, Receipt>();
  const add = (r: Receipt) => {
    const k = r.trx.toUpperCase();
    if (!out.has(k)) out.set(k, { ...r, trx: k });
  };

  // 1) Labelled SMS: each TrxID takes the text since the previous one as its message.
  let last = 0;
  const labelled = [...text.matchAll(TRX_LABEL)];
  for (const m of labelled) {
    const end = (m.index ?? 0) + m[0].length;
    const chunk = text.slice(last, end + 40);
    last = end;
    const amt = chunk.match(AMOUNT)?.[1];
    add({ trx: m[1], amount: amt ? Math.round(Number(amt.replace(/,/g, ""))) : undefined, sender: chunk.match(SENDER)?.[1], raw: chunk.trim().slice(0, 500) });
  }
  if (labelled.length) return [...out.values()];

  // 2) Plain lines: "TRXID [amount] [sender]".
  for (const line of text.split(/\r?\n|,(?!\d{3})|;/)) {
    const l = line.trim().toUpperCase();
    const id = l.match(BARE)?.[0];
    if (!id) continue;
    const rest = l.replace(id, " ");
    const sender = rest.match(/\+?8?8?01\d{9}/)?.[0];
    const amt = rest.replace(sender ?? "", " ").match(/\d[\d,]*(?:\.\d+)?/)?.[0];
    add({ trx: id, amount: amt ? Math.round(Number(amt.replace(/,/g, ""))) : undefined, sender, raw: line.trim().slice(0, 500) });
  }
  return [...out.values()];
}
