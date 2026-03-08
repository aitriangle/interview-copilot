/**
 * lib/server/embeddings.ts
 * ─────────────────────────
 * OpenAI text-embedding-3-small for semantic search.
 * Replaces fastembed (Python local model).
 */

import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const EMBEDDING_MODEL = "text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;

export async function embedText(text: string): Promise<number[]> {
    const response = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: text.slice(0, 8192), // max tokens safety
    });
    return response.data[0].embedding;
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
    const response = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: texts.map((t) => t.slice(0, 8192)),
    });
    return response.data.map((d) => d.embedding);
}
