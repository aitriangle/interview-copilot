import { NextRequest, NextResponse } from "next/server";
import { clearAllCache } from "@/lib/server/rag";

export async function DELETE(_req: NextRequest) {
    try {
        await clearAllCache();
        return new NextResponse(null, { status: 204 });
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
