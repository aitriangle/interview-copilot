import { NextRequest, NextResponse } from "next/server";
import { extractText, chunkText } from "@/lib/server/documents";
import { deleteChunksBySource, storeChunks, clearAllCache } from "@/lib/server/rag";
import { getSupabaseAdmin } from "@/lib/supabase";
import { callClaude } from "@/lib/server/claude";

const PROFILE_SOURCE = "candidate_profile.json";
const STORIES_SOURCE = "star_stories.md";

const PROFILE_SYSTEM = `You are a CV/resume data extractor. Extract structured information from the provided CV text and return ONLY valid JSON — no markdown fences, no explanation, no extra text.

Return a JSON object with exactly this structure:
{
  "personal": {
    "name": "",
    "title": "",
    "location": "",
    "visa_status": "",
    "email": "",
    "phone": "",
    "linkedin": "",
    "years_experience": ""
  },
  "summary": "",
  "skills": {
    "generative_ai": [],
    "llm_finetuning": [],
    "ml_tools": [],
    "cloud_devops": [],
    "voice_ai": [],
    "databases": [],
    "programming": [],
    "business_tools": []
  },
  "education": [
    { "degree": "", "institution": "", "location": "", "year": null, "dissertation": "", "research_areas": [], "awards": [], "major": "", "gpa": "" }
  ],
  "experience": [
    { "role": "", "company": "", "location": "", "period": "", "type": "", "highlights": [] }
  ],
  "key_metrics": {}
}`;

const STORIES_SYSTEM = `You are a career coach specialising in interview preparation.
From the CV text provided, identify 5–10 significant achievements and write them as STAR interview stories.
Return each story with sections for Situation, Task, Action, Result, and Metrics.`;

interface ProfileData {
    personal?: { name?: string; title?: string };
    summary?: string;
    skills?: Record<string, string[]>;
    [key: string]: unknown;
}

function profileToText(profile: ProfileData): string {
    const parts = [];
    if (profile.personal?.name) parts.push(`Name: ${profile.personal.name}`);
    if (profile.personal?.title) parts.push(`Title: ${profile.personal.title}`);
    if (profile.summary) parts.push(`Summary: ${profile.summary}`);
    if (profile.skills) {
        parts.push("Skills:");
        for (const [cat, items] of Object.entries(profile.skills)) {
            if (items.length) parts.push(`  - ${cat}: ${items.join(", ")}`);
        }
    }
    return parts.join("\n");
}

export async function POST(req: NextRequest) {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ detail: "No file provided" }, { status: 400 });

    try {
        const buffer = Buffer.from(await file.arrayBuffer());
        const cvText = await extractText(buffer, file.name);

        if (!cvText.trim()) return NextResponse.json({ detail: "Empty file" }, { status: 422 });

        // AI EXtraction
        const profileJson = await callClaude(PROFILE_SYSTEM, `Extract the candidate profile from this CV:\n\n${cvText}`);
        let profileData: ProfileData;
        try {
            profileData = JSON.parse(profileJson.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, ""));
        } catch {
            throw new Error("AI returned invalid JSON profile");
        }

        const name = profileData.personal?.name || "Candidate";
        const storiesMarkdown = await callClaude(
            STORIES_SYSTEM.replace("{candidate_name}", name),
            `Generate STAR stories from this CV:\n\n${cvText}`
        );

        // PERSISTENCE
        const db = getSupabaseAdmin();
        // 1. Save profile and stories to database
        await db.from("candidate_profile").delete().neq("id", "00000000-0000-0000-0000-000000000000");
        await db.from("candidate_profile").insert({ profile: profileData, stories: storiesMarkdown });

        // 2. Clear old RAG and re-index
        await deleteChunksBySource(PROFILE_SOURCE);
        await deleteChunksBySource(STORIES_SOURCE);

        const profileText = profileToText(profileData);
        const profileChunks = chunkText(profileText, PROFILE_SOURCE);
        const storiesChunks = chunkText(storiesMarkdown, STORIES_SOURCE);

        await storeChunks([...profileChunks, ...storiesChunks]);

        // 3. Clear cache
        await clearAllCache();

        return NextResponse.json({
            status: "success",
            backup_id: "supabase",
            filename: file.name,
            profile: profileData,
            stories: storiesMarkdown
        });
    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
