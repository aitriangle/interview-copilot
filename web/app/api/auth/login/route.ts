import { NextRequest, NextResponse } from "next/server";
import { getUserByEmail, verifyPassword, createToken } from "@/lib/server/db";

export async function POST(req: NextRequest) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json({ detail: "Missing email or password" }, { status: 400 });
        }

        const user = await getUserByEmail(email);
        if (!user || !(await verifyPassword(password, user.password_hash))) {
            return NextResponse.json({ detail: "Invalid email or password" }, { status: 401 });
        }

        const token = await createToken(user.id);

        return NextResponse.json({
            access_token: token,
            token_type: "bearer",
            user: { id: user.id, email: user.email, name: user.name }
        });
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
