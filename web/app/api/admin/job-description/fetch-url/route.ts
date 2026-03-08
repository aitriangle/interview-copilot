import { NextRequest, NextResponse } from "next/server";
import { deleteChunksBySource, storeChunks } from "@/lib/server/rag";
import { chunkText } from "@/lib/server/documents";
import { getSupabaseAdmin } from "@/lib/supabase";

const JD_SOURCE = "job_description";

function stripHtml(html: string): string {
    // Very simple HTML stripping for Vercel
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export async function POST(req: NextRequest) {
    const { url } = await req.json();

    if (!url) return NextResponse.json({ detail: "Missing URL" }, { status: 400 });

    try {
        const response = await fetch(url, {
            headers: { "User-Agent": "Mozilla/5.0 (compatible; InterviewAssistant/1.0)" },
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const contentType = response.headers.get("content-type") || "";
        let jdText = "";
        if (contentType.includes("html")) {
            jdText = stripHtml(await response.text());
        } else {
            jdText = await response.text();
        }

        if (jdText.length < 100) throw new Error("Could not extract enough readable text from URL");

        const db = getSupabaseAdmin();
        await deleteChunksBySource(JD_SOURCE);

        const { data: current } = await db.from("global_job_description").select("id").maybeSingle();
        if (current) {
            await db.from("global_job_description").update({ text: jdText, updated_at: new Date() }).eq("id", current.id);
        } else {
            await db.from("global_job_description").insert({ text: jdText });
        }

        const chunks = chunkText(jdText, JD_SOURCE);
        const stored = await storeChunks(chunks);

        return NextResponse.json({ status: "success", text: jdText, chunks: stored });
    } catch (error: unknown) {
        return NextResponse.json({ status: "fetch_failed", detail: (error as Error).message });
    }
}
