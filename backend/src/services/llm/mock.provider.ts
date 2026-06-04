import type { ChatTurn } from "../../types.js";
import type { LlmProvider } from "./types.js";

/**
 * A zero-dependency, no-API-key provider used when LLM_PROVIDER=mock.
 *
 * It is NOT an LLM — it does light keyword matching against the knowledge that
 * was baked into the system prompt so the full app (UI -> API -> DB -> reply)
 * works end-to-end for local dev and grading even without OpenRouter credits.
 * The real intelligence lives in the OpenRouter provider.
 */
export class MockProvider implements LlmProvider {
  readonly name = "mock";

  async generate(systemPrompt: string, history: ChatTurn[]): Promise<string> {
    // Simulate a little latency so the "typing…" indicator is visible.
    await new Promise((r) => setTimeout(r, 500));

    const lastUser =
      [...history].reverse().find((t) => t.role === "user")?.content ?? "";
    const q = lastUser.toLowerCase();

    const knowledge = systemPrompt.toLowerCase();
    // Whole-word matching so e.g. "ship" doesn't trip the "hi" greeting rule.
    const mentions = (...keys: string[]) =>
      keys.some((k) => new RegExp(`\\b${k}\\b`, "i").test(q));

    // Check specific intents before the generic greeting.
    if (mentions("ship", "shipping", "delivery", "deliver", "usa", "international")) {
      return "We ship from Austin, TX. US standard shipping is 3–5 business days (free over $50, otherwise $5), and express is 1–2 days for $15. We also ship internationally to most countries in 7–14 business days. Anything specific you'd like to know?";
    }
    if (mentions("return", "returns", "refund", "refunds", "exchange")) {
      return "You can return unused items in their original packaging within 30 days of delivery. Refunds go back to your original payment method within 5–7 business days of us receiving the item. US return shipping is free. Want help starting a return?";
    }
    if (mentions("hours", "contact", "open", "support team", "human")) {
      return "Our human team is available Mon–Fri, 9am–6pm US Central Time at support@marlowesupply.co. Outside those hours I'm happy to help right here.";
    }
    if (mentions("track", "tracking", "where", "status")) {
      return "A tracking link is emailed as soon as your order ships. If you can't find it, check spam — or share your order number with support@marlowesupply.co and we'll resend it.";
    }
    if (mentions("pay", "payment", "payments", "card", "cards")) {
      return "We accept all major credit/debit cards, Apple Pay, Google Pay and Shop Pay. We never store full card numbers.";
    }
    if (mentions("warranty", "broken", "damaged", "defect", "defective")) {
      return "All Marlowe products have a 1-year warranty against defects. If something arrived damaged, send a photo and your order number to support@marlowesupply.co for a free replacement.";
    }
    if (mentions("hello", "hi", "hey", "yo", "hiya")) {
      return "Hi! I'm the Marlowe Supply Co. assistant. I can help with shipping, returns, order tracking, payments and more. What can I do for you?";
    }

    // Fallback that still feels on-brand and grounded in the seeded knowledge.
    const hasKnowledge = knowledge.includes("marlowe");
    return hasKnowledge
      ? "I'm running in offline demo mode right now, so I can answer common questions about shipping, returns, order tracking, payments, support hours and warranty. Could you rephrase your question around one of those?"
      : "I'm running in offline demo mode. Ask me about shipping, returns, tracking, payments, support hours or warranty.";
  }
}
