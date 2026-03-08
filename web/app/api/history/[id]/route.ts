import { NextRequest, NextResponse } from "next/server";
import { deleteCacheEntry } from "@/lib/server/rag";

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await deleteCacheEntry(params.id);
        return new NextResponse(null, { status: 204 });
    } catch (error: any) {
        return NextResponse.json({ detail: error.message }, { status: 500 });
    }
}
