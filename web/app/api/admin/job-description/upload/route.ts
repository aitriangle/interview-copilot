import { NextRequest, NextResponse } from "next/server";
import { extractText, chunkText } from "@/lib/server/documents";
import { deleteChunksBySource, storeChunks } from "@/lib/server/rag";
import { getSupabaseAdmin } from "@/lib/supabase";

const JD_SOURCE = "job_description";

export async function POST(req: NextRequest) {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ detail: "No file provided" }, { status: 400 });

    try {
        const buffer = Buffer.from(await file.arrayBuffer());
        const text = await extractText(buffer, file.name);

        if (!text.trim()) return NextResponse.json({ detail: "Empty file" }, { status: 422 });

        const db = getSupabaseAdmin();
        await deleteChunksBySource(JD_SOURCE);

        const { data: current } = await db.from("global_job_description").select("id").maybeSingle();
        const jdText = text.trim();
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
