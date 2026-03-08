import { NextRequest, NextResponse } from "next/server";
import { getAllCache } from "@/lib/server/rag";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
    try {
        const history = await getAllCache();
        return NextResponse.json(history);
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
