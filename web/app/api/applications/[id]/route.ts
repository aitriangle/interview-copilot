import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/server/auth-helper";
import { getApplication, updateApplication, deleteApplication } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });

    try {
        const app = await getApplication(params.id, user.id);
        if (!app) return NextResponse.json({ detail: "Not found" }, { status: 404 });
        return NextResponse.json(app);
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}

export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        const app = await updateApplication(params.id, user.id, body);
        if (!app) return NextResponse.json({ detail: "Not found" }, { status: 404 });
        return NextResponse.json(app);
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });

    try {
        await deleteApplication(params.id, user.id);
        return new NextResponse(null, { status: 204 });
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
