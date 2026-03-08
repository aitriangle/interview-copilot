/**
 * lib/server/db.ts
 * ─────────────────
 * Typed database helpers using Supabase admin client (server-side only).
 * Replaces SQLAlchemy + aiosqlite.
 */

import { getSupabaseAdmin } from "@/lib/supabase";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET_KEY ?? "change-me-in-production"
);
const JWT_EXPIRE_MINUTES = parseInt(process.env.JWT_EXPIRE_MINUTES ?? "10080");

// ── Types ─────────────────────────────────────────────────────────────────────

export interface DbUser {
    id: string;
    email: string;
    name: string;
    created_at: string;
}

export interface DbApplication {
    id: string;
    user_id: string;
    company: string;
    role: string;
    status: string;
    job_description_text: string | null;
    interview_date: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

// ── Auth helpers ──────────────────────────────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
}

export async function verifyPassword(
    password: string,
    hash: string
): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

export async function createToken(userId: string): Promise<string> {
    return new SignJWT({ sub: userId })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime(`${JWT_EXPIRE_MINUTES}m`)
        .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<string | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        return payload.sub ?? null;
    } catch {
        return null;
    }
}

// ── User helpers ──────────────────────────────────────────────────────────────

export async function getUserByEmail(
    email: string
): Promise<(DbUser & { password_hash: string }) | null> {
    const db = getSupabaseAdmin();
    const { data } = await db
        .from("users")
        .select("id, email, name, password_hash, created_at")
        .eq("email", email.toLowerCase())
        .maybeSingle();
    return data;
}

export async function createUser(
    email: string,
    password: string,
    name: string
): Promise<DbUser> {
    const db = getSupabaseAdmin();
    const password_hash = await hashPassword(password);
    const { data, error } = await db
        .from("users")
        .insert({ email: email.toLowerCase(), password_hash, name: name.trim() })
        .select("id, email, name, created_at")
        .single();
    if (error) throw new Error(error.message);
    return data;
}

export async function getUserById(id: string): Promise<DbUser | null> {
    const db = getSupabaseAdmin();
    const { data } = await db
        .from("users")
        .select("id, email, name, created_at")
        .eq("id", id)
        .maybeSingle();
    return data;
}

// ── Application helpers ───────────────────────────────────────────────────────

export async function listApplications(userId: string): Promise<DbApplication[]> {
    const db = getSupabaseAdmin();
    const { data, error } = await db
        .from("applications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
}

export async function getApplication(
    id: string,
    userId: string
): Promise<DbApplication | null> {
    const db = getSupabaseAdmin();
    const { data } = await db
        .from("applications")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .maybeSingle();
    return data;
}

export async function createApplication(
    userId: string,
    body: {
        company: string;
        role: string;
        status?: string;
        job_description_text?: string | null;
        interview_date?: string | null;
        notes?: string | null;
    }
): Promise<DbApplication> {
    const db = getSupabaseAdmin();
    const { data, error } = await db
        .from("applications")
        .insert({ user_id: userId, ...body })
        .select()
        .single();
    if (error) throw new Error(error.message);
    return data;
}

export async function updateApplication(
    id: string,
    userId: string,
    updates: Partial<Omit<DbApplication, "id" | "user_id" | "created_at" | "updated_at">>
): Promise<DbApplication | null> {
    const db = getSupabaseAdmin();
    const { data, error } = await db
        .from("applications")
        .update(updates)
        .eq("id", id)
        .eq("user_id", userId)
        .select()
        .single();
    if (error) throw new Error(error.message);
    return data;
}

export async function deleteApplication(
    id: string,
    userId: string
): Promise<void> {
    const db = getSupabaseAdmin();
    const { error } = await db
        .from("applications")
        .delete()
        .eq("id", id)
        .eq("user_id", userId);
    if (error) throw new Error(error.message);
}
