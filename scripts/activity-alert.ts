// Activity alert: tells the team on Telegram when a wallet outside the team uses
// covault-core (a fill, a write, an offer, a claim). Runs after each keeper pass on
// GitHub Actions. Read-only: it signs nothing and needs no mnemonic.
//
//   npm run alert            check for new outside activity and send it
//   npm run alert -- --test  send a test message to confirm the bot and chat work
//
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (without them it does nothing),
// CONTRACT_ADDRESS, NETWORK, TEAM_ADDRESSES (comma separated, besides the deployer).
// It remembers the newest block it has reported in ALERT_STATE so nothing is sent twice.
// The workflow log is public, so it prints txids and counts only, never wallets.

import "dotenv/config";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const NETWORK = (process.env.NETWORK ?? "testnet") as "testnet" | "mainnet";
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS ?? "";
const CORE = `${CONTRACT_ADDRESS}.${process.env.CONTRACT_NAME ?? "covault-core"}`;
const API = NETWORK === "mainnet" ? "https://api.hiro.so" : "https://api.testnet.hiro.so";
const TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? "";
const CHAT = process.env.TELEGRAM_CHAT_ID ?? "";
const STATE = process.env.ALERT_STATE ?? ".activity-alert-state.json";
const TEAM = new Set(
  [CONTRACT_ADDRESS, ...(process.env.TEAM_ADDRESSES ?? "").split(",")].map((a) => a.trim()).filter(Boolean),
);
const PAGE = 50;
const MAX_PAGES = 10;
const MAX_LINES = 15;

type Tx = {
  tx_id: string;
  tx_status: string;
  tx_type: string;
  sender_address: string;
  block_height: number;
  contract_call?: { contract_id: string; function_name: string; function_args?: { name: string; repr: string }[] };
};

// Plain-language summary of each call, from its arguments (uints already stripped of "u").
const WHAT: Record<string, (a: Record<string, string>) => string> = {
  "fill-offer": (a) => `Fill: bought ${a.qty} from offer ${a["offer-id"]}`,
  "write-options": (a) => `Write: ${a.qty} options on series ${a.id}`,
  "list-offer": (a) => `New offer: ${a.qty} on series ${a.id} at ${a.price} per contract`,
  "cancel-offer": (a) => `Offer ${a["offer-id"]} cancelled`,
  "close-pair": (a) => `Close: ${a.qty} on series ${a.id}`,
  exercise: (a) => `Claim: ${a.qty} on series ${a.id}`,
  reclaim: (a) => `Reclaim: ${a.qty} on series ${a.id}`,
  "transfer-long": (a) => `Transfer: ${a.qty} long on series ${a.id}`,
  settle: (a) => `Settlement of series ${a.id}`,
};

async function main() {
  if (!TOKEN || !CHAT) {
    console.log("::notice::TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set, so no activity alert was checked.");
    return;
  }
  if (!CONTRACT_ADDRESS) throw new Error("CONTRACT_ADDRESS is not set");

  if (process.argv.includes("--test")) {
    await send(`Covault activity alerts are connected (${NETWORK}). You will hear here when a wallet outside the team uses covault-core.`);
    console.log("test alert sent");
    return;
  }

  const lastBlock = readState();
  const fresh: Tx[] = [];
  let newest = lastBlock ?? 0;
  outer: for (let page = 0; page < MAX_PAGES; page++) {
    const r = await fetch(`${API}/extended/v1/address/${CORE}/transactions?limit=${PAGE}&offset=${page * PAGE}`);
    if (!r.ok) throw new Error(`Hiro API returned ${r.status}`);
    const { results } = (await r.json()) as { results: Tx[] };
    for (const tx of results) {
      if (lastBlock !== null && tx.block_height <= lastBlock) break outer;
      newest = Math.max(newest, tx.block_height);
      const call = tx.contract_call;
      if (tx.tx_status === "success" && call?.contract_id === CORE && !TEAM.has(tx.sender_address)) fresh.push(tx);
    }
    if (results.length < PAGE) break;
  }

  if (fresh.length) {
    fresh.reverse(); // oldest first
    const lines = fresh.slice(0, MAX_LINES).map(describe);
    if (fresh.length > MAX_LINES) lines.push(`...and ${fresh.length - MAX_LINES} more.`);
    const head = fresh.length === 1 ? "New outside activity on Covault:" : `${fresh.length} new outside actions on Covault:`;
    await send(`${head}\n\n${lines.join("\n\n")}`);
    console.log(`alert sent for ${fresh.length} transaction(s): ${fresh.map((t) => t.tx_id).join(", ")}`);
  } else {
    console.log(lastBlock === null ? "first check: no outside activity so far" : "no new outside activity");
  }
  writeFileSync(STATE, JSON.stringify({ lastBlock: newest }) + "\n");
}

function describe(tx: Tx): string {
  const call = tx.contract_call!;
  const args: Record<string, string> = {};
  for (const a of call.function_args ?? []) args[a.name] = a.repr.replace(/^u(?=\d)/, "");
  const who = `${tx.sender_address.slice(0, 6)}...${tx.sender_address.slice(-4)}`;
  return [
    WHAT[call.function_name]?.(args) ?? call.function_name,
    `Wallet ${who}`,
    `https://explorer.hiro.so/txid/${tx.tx_id}?chain=${NETWORK}`,
  ].join("\n");
}

function readState(): number | null {
  if (!existsSync(STATE)) return null;
  const n = Number(JSON.parse(readFileSync(STATE, "utf8")).lastBlock);
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function send(text: string) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT, text, disable_web_page_preview: true }),
  });
  // Never echo the response body or URL: the URL holds the bot token.
  if (!r.ok) throw new Error(`Telegram refused the message (HTTP ${r.status}). Check the bot token, the chat id, and that the bot is in the chat.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
