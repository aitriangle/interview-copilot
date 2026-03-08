export const config = {
  apiUrl: "",
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "AI Interview Assistant",
  defaultLanguage: process.env.NEXT_PUBLIC_DEFAULT_LANGUAGE ?? "en-US",
} as const;

export type Config = typeof config;
