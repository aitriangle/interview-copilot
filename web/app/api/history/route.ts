import { NextRequest, NextResponse } from "next/server";
import { getAllCache } from "@/lib/server/rag";

export async function GET(req: NextRequest) {
    try {
        const history = await getAllCache();
        return NextResponse.json(history);
    } catch (error: any) {
        return NextResponse.json({ detail: error.message }, { status: 500 });
    }
}
