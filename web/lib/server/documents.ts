/**
 * lib/server/documents.ts
 * ────────────────────────
 * Document text extraction and chunking.
 * Replaces document_processor.py (pypdf, python-docx, tiktoken).
 */

import { encoding_for_model } from "tiktoken";

const CHUNK_SIZE_TOKENS = parseInt(process.env.CHUNK_SIZE_TOKENS ?? "500");
const CHUNK_OVERLAP_TOKENS = parseInt(process.env.CHUNK_OVERLAP_TOKENS ?? "50");

// ── Text extraction ───────────────────────────────────────────────────────────

export async function extractText(
    buffer: Buffer,
    filename: string
): Promise<string> {
    const ext = filename.split(".").pop()?.toLowerCase() ?? "";

    if (ext === "pdf") {
        // Robust PDF import for Next.js serverless functions (handles both default and module exports)
        const pdfModule = await import("pdf-parse");
        const pdfParse = (pdfModule.default || pdfModule) as (buffer: Buffer) => Promise<{ text: string }>;
        const result = await pdfParse(buffer);
        return result.text;
    }

    if (ext === "docx" || ext === "doc") {
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    }

    if (ext === "txt" || ext === "md") {
        return buffer.toString("utf-8");
    }

    throw new Error(
        `Unsupported file type '.${ext}'. Supported: pdf, docx, doc, txt, md`
    );
}

// ── Text chunking ─────────────────────────────────────────────────────────────

export function chunkText(
    text: string,
    source: string,
    chunkSizeTokens = CHUNK_SIZE_TOKENS,
    overlapTokens = CHUNK_OVERLAP_TOKENS
): Array<{ text: string; source: string }> {
    const enc = encoding_for_model("gpt-3.5-turbo"); // similar tokenizer
    const tokens = enc.encode(text);
    const chunks: Array<{ text: string; source: string }> = [];

    let start = 0;
    while (start < tokens.length) {
        const end = Math.min(start + chunkSizeTokens, tokens.length);
        const chunkTokens = tokens.slice(start, end);
        const chunkText = new TextDecoder().decode(enc.decode(chunkTokens));
        chunks.push({ text: chunkText, source });
        start += chunkSizeTokens - overlapTokens;
    }

    enc.free();
    return chunks;
}
