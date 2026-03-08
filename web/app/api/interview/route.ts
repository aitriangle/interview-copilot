import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/server/auth-helper";
import { lookupCache, saveToCache, retrieveContext } from "@/lib/server/rag";
import { callClaude, streamClaude } from "@/lib/server/claude";
import { getApplication } from "@/lib/server/db";
import { getSupabaseAdmin } from "@/lib/supabase";

const CLASSIFIER_PROMPT = `Classify the following interview question into exactly one of these categories:
behavioral, technical, system_design, hr, unknown.
Respond with ONLY the category name in lowercase.`;

const CANDIDATE_GROUNDING = `You are the candidate, speaking directly to an interviewer in a live interview.
1. Speak in first person ("In my experience...", "At [Company], I...").
2. Connect your answer to the job description if provided.
3. Use ONLY provided background information.
4. Be conversational and concise.`;

const SYSTEM_PROMPTS: Record<string, string> = {
    behavioral: "Focus on the STAR method. Use specific situations and numbers.",
    technical: "Give clear technical explanations and code examples where helpful.",
    system_design: "Discuss architecture, tradeoffs, and scalability.",
    hr: "Be positive and focused on culture fit.",
    unknown: "Be professional and helpful."
};

export async function POST(req: NextRequest) {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });

    try {
        const { text: question, applicationId } = await req.json();
        if (!question) return NextResponse.json({ detail: "Question required" }, { status: 400 });

        // 1. LOOKUP CACHE
        const cached = await lookupCache(question);
        if (cached) {
            // Mock streaming for cache hit if needed, but for now just send back
            return NextResponse.json({
                type: "complete",
                answer: cached.answer,
                intent: cached.intent,
                from_cache: true
            });
        }

        // 2. CLASSIFY INTENT
        const intent = await callClaude(CLASSIFIER_PROMPT, question).then(res => res.trim().toLowerCase());

        // 3. RETRIEVE CONTEXT
        const ragContext = await retrieveContext(question);

        // 4. GET APPLICATION JD (if applicable)
        let jdText = "";
        if (applicationId) {
            const app = await getApplication(applicationId, user.id);
            jdText = app?.job_description_text || "";
        }
        if (!jdText) {
            const { data } = await getSupabaseAdmin().from("global_job_description").select("text").maybeSingle();
            jdText = data?.text || "";
        }

        // 5. CONSTRUCT FINAL PROMPT
        const systemPrompt = CANDIDATE_GROUNDING + "\n\n" + (SYSTEM_PROMPTS[intent] || SYSTEM_PROMPTS.unknown);
        const userMessage = `
JOB DESCRIPTION:
${jdText || "Not provided."}

CANDIDATE BACKGROUND:
${ragContext || "Not provided."}

INTERVIEW QUESTION:
${question}
`.trim();

        // 6. STREAM RESPONSE (Anthropic)
        // For Vercel, we can return a ReadableStream directly via a new Response object.
        const stream = await streamClaude(systemPrompt, userMessage);
        const encoder = new TextEncoder();
        let fullAnswer = "";

        const responseStream = new ReadableStream({
            async start(controller) {
                // Initial metadata: intent
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "intent", intent })}\n\n`));

                for await (const event of stream) {
                    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
                        const token = event.delta.text;
                        fullAnswer += token;
                        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "token", content: token })}\n\n`));
                    }
                }

                // 7. SAVE TO CACHE (async)
                if (fullAnswer) {
                    saveToCache({ question, answer: fullAnswer, intent, provider: "claude" }).catch(e => console.error("Cache save error:", e));
                }

                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "complete" })}\n\n`));
                controller.close();
            }
        });

        return new Response(responseStream, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive"
            }
        });

    } catch (error: unknown) {
        return NextResponse.json({ detail: (error as Error).message }, { status: 500 });
    }
}
