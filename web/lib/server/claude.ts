import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

const DEFAULT_MODEL = "claude-3-5-sonnet-20240620";

export async function callClaude(
    system: string,
    userMessage: string,
    model = DEFAULT_MODEL
) {
    const response = await anthropic.messages.create({
        model,
        max_tokens: 4096,
        system,
        messages: [{ role: "user", content: userMessage }],
    });
    return (response.content[0] as { text: string }).text;
}

export async function streamClaude(
    system: string,
    userMessage: string,
    model = DEFAULT_MODEL
) {
    return anthropic.messages.stream({
        model,
        max_tokens: 4096,
        system,
        messages: [{ role: "user", content: userMessage }],
    });
}
