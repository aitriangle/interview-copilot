import { NextRequest, NextResponse } from "next/server";
import { deleteCacheEntry } from "@/lib/server/rag";

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await deleteCacheEntry(params.id);
        return new NextResponse(null, { status: 204 });
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
