import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  chargeForOffer,
  creditsStillRemaining,
  goalCardLines,
} from "../src/utils/voucherGoal.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function check(name, actual, expected) {
  const same = JSON.stringify(actual) === JSON.stringify(expected);
  if (!same) failures.push(`${name}\n  expected ${JSON.stringify(expected)}\n  actual   ${JSON.stringify(actual)}`);
  else console.log(`ok ${name}`);
}

const openGoal = {
  offerId: "offer-1",
  goalPrice: 850,
  fullPrice: 1000,
  earned: 100,
  endsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
};

check("balance gap after a spend", creditsStillRemaining(850, 220), 630);
check("balance already covers the goal price", creditsStillRemaining(850, 850), null);
check("balance above the goal price", creditsStillRemaining(850, 900), null);
check("unknown balance", creditsStillRemaining(850, null), null);

const afterSpend = goalCardLines(openGoal, 220);
check("earn count stays on credits earned", afterSpend.countLabel, "100 of 850");
check("earn line is what is left to earn", afterSpend.earnLabel, "750 more");
check("card shows credits still remaining", afterSpend.balanceLabel, "630 credits remaining");
check(
  "back of the card keeps both numbers",
  afterSpend.backLabel,
  "100 of 850 · 750 more · 630 credits remaining"
);

const readyShort = goalCardLines({ ...openGoal, earned: 850 }, 400);
check("unlocked price on the card", readyShort.countLabel, "850 CREDITS");
check("goal ready", readyShort.earnLabel, "Goal ready");
check("ready with a short balance", readyShort.balanceLabel, "450 credits remaining");

const covered = goalCardLines(openGoal, 900);
check("no remaining line when the balance covers it", covered.balanceLabel, null);
check("earn line still shows while covered", covered.countLabel, "100 of 850");

check(
  "closed goal draws no lines",
  goalCardLines({ ...openGoal, endsAt: new Date(Date.now() - 1000).toISOString() }, 220),
  null
);

check(
  "buy stays at full price before the counter is full",
  chargeForOffer({ _id: "offer-1", creditsRequired: 1000 }, openGoal),
  1000
);
check(
  "buy uses the goal price once earned",
  chargeForOffer({ _id: "offer-1", creditsRequired: 1000 }, { ...openGoal, earned: 850 }),
  850
);

const card = fs.readFileSync(path.join(root, "src/components/shop/RewardCard.jsx"), "utf8");
const shop = fs.readFileSync(path.join(root, "src/pages/user/Shop.jsx"), "utf8");
check("reward card renders the shared goal lines", card.includes("goalCardLines"), true);
check("reward card prints the balance line", card.includes("lines.balanceLabel"), true);
check("shop passes the live balance into the card", shop.includes("userCredits={isLoggedIn ? userCredits : undefined}"), true);
check("shop passes the goal into the card", shop.includes("goal={goal}"), true);

if (failures.length) {
  console.error(`\n${failures.length} failed`);
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log("\ngoal card checks passed");
