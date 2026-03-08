import { NextRequest, NextResponse } from "next/server";
import { createUser, getUserByEmail, verifyPassword, createToken } from "@/lib/server/db";

export async function POST(req: NextRequest) {
    try {
        const { email, password, name } = await req.json();

        if (!email || !password || !name) {
            return NextResponse.json({ detail: "Missing fields" }, { status: 400 });
        }

        const existing = await getUserByEmail(email);
        if (existing) {
            return NextResponse.json({ detail: "Email already registered" }, { status: 400 });
        }

        const user = await createUser(email, password, name);
        const token = await createToken(user.id);

        return NextResponse.json({
            access_token: token,
            token_type: "bearer",
            user: { id: user.id, email: user.email, name: user.name }
        }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ detail: error.message }, { status: 500 });
    }
}
