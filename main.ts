// One dated Bitcoin price call for next Friday, with the single market
// reason behind it. The level sits a little above the roughly $47,700
// spot seen on Sunday 13 December 2026: the flow picture just turned
// while sentiment stayed washed out, which is the setup for a steady
// bid to walk a thin offer side higher into the Friday print.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface PriceCall {
  asset: string;
  levelUsd: string;
  targetDay: string;
  flowSignal: string;
  sentiment: string;
  mechanism: string;
}

const call: PriceCall = {
  asset: "Bitcoin",
  levelUsd: "$49,850",
  targetDay: "Friday, December 18",
  flowSignal: "six weeks of ETF outflows just ended",
  sentiment: "fear at 7",
  mechanism:
    "leaving thin offers above a washed-out, under-owned market",
};

function renderCall(c: PriceCall): string {
  const head = `${c.asset}: ${c.levelUsd} by ${c.targetDay}`;
  const why = `${c.flowSignal} with ${c.sentiment}, ${c.mechanism}.`;
  return `${head} — ${why}`;
}

function assertGateRules(text: string): void {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 160) {
    problems.push(`length ${text.length} outside 1..160`);
  }
  if (!text.trim()) problems.push("entry is only whitespace");
  if (/[\r\n]/.test(text)) problems.push("entry must be a single line");
  if (!/\$\d{2},\d{3}/.test(text)) problems.push("no exact dollar figure");
  const dollarFigures = text.match(/\$/g) ?? [];
  if (dollarFigures.length !== 1) {
    problems.push(`expected one dollar figure, found ${dollarFigures.length}`);
  }
  if (!text.includes("Friday, December 18")) {
    problems.push("the call is not dated to Friday, December 18");
  }
  if (/\b(range|between|either|or)\b/i.test(text)) {
    problems.push("the call hedges instead of naming one level and reason");
  }
  if (problems.length > 0) {
    throw new Error(`entry failed its own gate: ${problems.join("; ")}`);
  }
}

const entry = renderCall(call);
assertGateRules(entry);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), `${entry}\n`, "utf8");
console.log(`${entry} (${entry.length} chars)`);
