import { NextRequest, NextResponse } from "next/server";
import { clearAllCache } from "@/lib/server/rag";

export async function DELETE(req: NextRequest) {
    try {
        await clearAllCache();
        return new NextResponse(null, { status: 204 });
    } catch (error: any) {
        return NextResponse.json({ detail: error.message }, { status: 500 });
    }
}
