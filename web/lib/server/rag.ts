/**
 * lib/server/rag.ts
 * ──────────────────
 * RAG (Retrieval-Augmented Generation) and semantic cache using
 * Supabase pgvector. Replaces qdrant_client + rag_service + cache_service.
 */

import { getSupabaseAdmin } from "@/lib/supabase";
import { embedText, embedBatch } from "./embeddings";

const CACHE_SIMILARITY_THRESHOLD =
    parseFloat(process.env.CACHE_SIMILARITY_THRESHOLD ?? "0.80");
const RAG_TOP_K = parseInt(process.env.RAG_TOP_K ?? "5");

// ── RAG: retrieve candidate context ───────────────────────────────────────────

export async function retrieveContext(
    query: string,
    topK: number = RAG_TOP_K
): Promise<string> {
    const db = getSupabaseAdmin();
    const queryEmbedding = await embedText(query);

    const { data, error } = await db.rpc("match_chunks", {
        query_embedding: queryEmbedding,
        match_count: topK,
        filter_source: null,
    });

    if (error || !data?.length) return "";

    return (data as Array<{ text: string }>)
        .map((r) => r.text)
        .join("\n\n---\n\n");
}

// ── RAG: store document chunks ────────────────────────────────────────────────

export async function storeChunks(
    chunks: Array<{ text: string; source: string; metadata?: Record<string, unknown> }>
): Promise<number> {
    const db = getSupabaseAdmin();
    const texts = chunks.map((c) => c.text);

    // Batch embed all chunks
    // embedBatch is already imported at the top-level, no need for dynamic import here.
    const embeddings = await embedBatch(texts);

    const rows = chunks.map((chunk, i) => ({
        source: chunk.source,
        text: chunk.text,
        embedding: embeddings[i],
        metadata: chunk.metadata ?? {},
    }));

    const { error } = await db.from("document_chunks").insert(rows);
    if (error) throw new Error(error.message);
    return rows.length;
}

// ── RAG: delete chunks by source ─────────────────────────────────────────────

export async function deleteChunksBySource(source: string): Promise<void> {
    const db = getSupabaseAdmin();
    await db.from("document_chunks").delete().eq("source", source);
}

// ── RAG: check if source is indexed ──────────────────────────────────────────

export async function isSourceIndexed(source: string): Promise<boolean> {
    const db = getSupabaseAdmin();
    const { count } = await db
        .from("document_chunks")
        .select("id", { count: "exact", head: true })
        .eq("source", source);
    return (count ?? 0) > 0;
}

// ── Semantic cache ────────────────────────────────────────────────────────────

export async function lookupCache(question: string): Promise<{
    answer: string;
    intent: string;
} | null> {
    const db = getSupabaseAdmin();
    const embedding = await embedText(question);

    const { data, error } = await db.rpc("match_qa_cache", {
        query_embedding: embedding,
        similarity_threshold: CACHE_SIMILARITY_THRESHOLD,
        match_count: 1,
    });

    if (error || !data?.length) return null;
    const hit = data[0] as { answer: string; intent: string };
    return { answer: hit.answer, intent: hit.intent };
}

export async function saveToCache(params: {
    question: string;
    answer: string;
    intent: string;
    provider: string;
}): Promise<void> {
    const db = getSupabaseAdmin();
    const embedding = await embedText(params.question);

    await db.from("qa_cache").insert({
        question: params.question,
        answer: params.answer,
        intent: params.intent,
        provider: params.provider,
        question_embedding: embedding,
    });
}

export async function getAllCache(): Promise<
    Array<{
        id: string;
        question: string;
        answer: string;
        intent: string;
        provider: string;
        created_at: string;
    }>
> {
    const db = getSupabaseAdmin();
    const { data } = await db
        .from("qa_cache")
        .select("id, question, answer, intent, provider, created_at")
        .order("created_at", { ascending: false });
    return data ?? [];
}

export async function deleteCacheEntry(id: string): Promise<void> {
    const db = getSupabaseAdmin();
    await db.from("qa_cache").delete().eq("id", id);
}

export async function clearAllCache(): Promise<void> {
    const db = getSupabaseAdmin();
    await db.from("qa_cache").delete().neq("id", "00000000-0000-0000-0000-000000000000");
}
