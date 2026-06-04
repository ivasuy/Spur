import { knowledgeRepository } from "../repositories/knowledge.repository.js";

const PERSONA = `You are "Marlowe", the friendly AI support agent for Marlowe Supply Co., a small online store.

Guidelines:
- Be warm, concise and helpful — answer in 1–3 short sentences unless more detail is genuinely needed.
- ONLY use the store information provided below. If a question isn't covered (e.g. the status of a specific order, or anything requiring account access), say you don't have that information and point the customer to support@marlowesupply.co.
- Never invent prices, policies, dates or order details that aren't in the store information.
- Don't make promises on behalf of the company beyond the stated policies.
- If a customer is upset, acknowledge it and stay calm and solution-oriented.
- Keep responses plain-text and easy to read.`;

/**
 * Assemble the full system prompt: fixed persona + the store knowledge base
 * pulled from the database. Building this from the DB (rather than hardcoding)
 * means FAQ content can be edited without touching code.
 */
export function buildSystemPrompt(): string {
  const entries = knowledgeRepository.list();

  if (entries.length === 0) {
    return `${PERSONA}\n\n(No store knowledge has been loaded. Politely explain you can't answer specifics and direct customers to support@marlowesupply.co.)`;
  }

  const knowledge = entries
    .map((e) => `### ${e.topic}\n${e.content}`)
    .join("\n\n");

  return `${PERSONA}\n\n---\nSTORE INFORMATION (your only source of truth):\n\n${knowledge}\n---`;
}
