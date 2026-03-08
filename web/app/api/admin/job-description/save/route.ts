import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { deleteChunksBySource, storeChunks } from "@/lib/server/rag";
import { chunkText } from "@/lib/server/documents";

const JD_SOURCE = "job_description";

export async function POST(req: NextRequest) {
    const { text } = await req.json();
    const jdText = text?.trim();

    if (!jdText) return NextResponse.json({ detail: "Empty text" }, { status: 422 });

    const db = getSupabaseAdmin();
    try {
        await deleteChunksBySource(JD_SOURCE);
        // Upsert into global_job_description (replace existing)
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
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
