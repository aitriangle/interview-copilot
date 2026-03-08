import { NextRequest } from "next/server";
import { verifyToken, getUserById, DbUser } from "./db";

export async function getAuthUser(req: NextRequest): Promise<DbUser | null> {
    // Check Authorization header first
    let token = req.headers.get("Authorization")?.split(" ")[1];

    // Fallback to auth_token cookie (used by browser-native fetch)
    if (!token) {
        token = req.cookies.get("auth_token")?.value;
    }

    if (!token) return null;

    const userId = await verifyToken(token);
    if (!userId) return null;

    return getUserById(userId);
}
