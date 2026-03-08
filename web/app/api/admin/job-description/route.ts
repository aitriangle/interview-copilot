import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { deleteChunksBySource, isSourceIndexed } from "@/lib/server/rag";

export const dynamic = "force-dynamic";

const JD_SOURCE = "job_description";

export async function GET(_req: NextRequest) {
    const db = getSupabaseAdmin();
    const { data } = await db
        .from("global_job_description")
        .select("text")
        .maybeSingle();

    const indexed = data ? await isSourceIndexed(JD_SOURCE) : false;

    return NextResponse.json({
        text: data?.text ?? "",
        indexed
    });
}

export async function DELETE(_req: NextRequest) {
    const db = getSupabaseAdmin();
    try {
        await deleteChunksBySource(JD_SOURCE);
        await db.from("global_job_description").delete().neq("id", "00000000-0000-0000-0000-000000000000"); // deletes all
        return new NextResponse(null, { status: 204 });
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
