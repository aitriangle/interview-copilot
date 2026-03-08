import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
    const db = getSupabaseAdmin();
    const { data } = await db
        .from("candidate_profile")
        .select("profile, stories")
        .maybeSingle();

    return NextResponse.json({
        profile: data?.profile ?? {},
        stories: data?.stories ?? ""
    });
}
