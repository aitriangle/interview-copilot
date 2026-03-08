import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/server/auth-helper";
import { listApplications, createApplication } from "@/lib/server/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });

    try {
        const apps = await listApplications(user.id);
        return NextResponse.json(apps);
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });

    try {
        const body = await req.json();
        const app = await createApplication(user.id, body);
        return NextResponse.json(app, { status: 201 });
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
