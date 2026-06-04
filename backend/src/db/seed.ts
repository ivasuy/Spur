import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { db } from "./client.js";
import { migrate } from "./migrate.js";
import { logger } from "../utils/logger.js";

/**
 * Seeds the domain knowledge for our fictional store, "Marlowe Supply Co."
 * — a small online shop selling well-made everyday goods (bags, bottles,
 * desk gear). These entries are injected into the LLM system prompt so the
 * agent answers FAQs reliably and consistently.
 *
 * Re-running is safe: we clear the table first so edits here become the source
 * of truth. Run via `npm run db:seed`.
 */
const KNOWLEDGE: Array<{ topic: string; content: string }> = [
  {
    topic: "Store overview",
    content:
      "Marlowe Supply Co. is a small online store selling well-made everyday essentials: canvas totes, insulated bottles, notebooks, and desk accessories. We ship from a single warehouse in Austin, Texas.",
  },
  {
    topic: "Shipping policy",
    content:
      "Orders are processed within 1 business day. Domestic (US) standard shipping takes 3–5 business days and is free on orders over $50 (otherwise a flat $5). Express shipping (1–2 business days) is $15. We ship internationally to most countries in 7–14 business days; international shipping is calculated at checkout and customers are responsible for any import duties.",
  },
  {
    topic: "International shipping — USA & beyond",
    content:
      "Yes, we ship to the USA (it's our home market) and to most countries worldwide. International delivery is typically 7–14 business days. Customers outside the US may be charged local import duties or taxes on delivery, which are not included in our prices.",
  },
  {
    topic: "Return & refund policy",
    content:
      "We accept returns within 30 days of delivery for unused items in original packaging. Start a return from your order confirmation email or by contacting support. Refunds are issued to the original payment method within 5–7 business days of us receiving the item. Return shipping is free for US orders; international customers cover return postage. Final-sale and personalized items can't be returned.",
  },
  {
    topic: "Order changes & cancellations",
    content:
      "Because we process orders quickly, we can usually only change or cancel an order within 1 hour of it being placed. Contact support as soon as possible with your order number and we'll do our best.",
  },
  {
    topic: "Order tracking",
    content:
      "A tracking link is emailed as soon as your order ships. If you can't find it, check your spam folder or ask support with your order number and we'll resend it.",
  },
  {
    topic: "Payment methods",
    content:
      "We accept all major credit and debit cards, Apple Pay, Google Pay, and Shop Pay. Payments are processed securely; we never store full card numbers.",
  },
  {
    topic: "Support hours & contact",
    content:
      "Our human support team is available Monday–Friday, 9am–6pm US Central Time (closed on US public holidays). You can reach us at support@marlowesupply.co. Outside those hours, this AI assistant can still help with most questions.",
  },
  {
    topic: "Warranty",
    content:
      "All Marlowe products carry a 1-year warranty against manufacturing defects. If something arrives damaged or fails under normal use, contact support with a photo and your order number for a free replacement.",
  },
];

export function seed(): void {
  // Ensure tables exist before inserting.
  migrate(false);

  const clear = db.prepare("DELETE FROM knowledge_entries");
  const insert = db.prepare(
    `INSERT INTO knowledge_entries (id, topic, content, sort_order)
     VALUES (?, ?, ?, ?)`,
  );

  // node:sqlite has no transaction() helper, so wrap manually for atomicity.
  db.exec("BEGIN");
  try {
    clear.run();
    KNOWLEDGE.forEach((entry, index) => {
      insert.run(randomUUID(), entry.topic, entry.content, index);
    });
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  logger.info("Seed complete", { entries: KNOWLEDGE.length });
}

const invokedDirectly = process.argv[1]
  ? fileURLToPath(import.meta.url) === resolve(process.argv[1])
  : false;

if (invokedDirectly) {
  seed();
}
