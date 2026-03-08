export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
  wsUrl: process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000/ws",
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "AI Interview Assistant",
  defaultLanguage: process.env.NEXT_PUBLIC_DEFAULT_LANGUAGE ?? "en-US",
} as const;

export type Config = typeof config;
