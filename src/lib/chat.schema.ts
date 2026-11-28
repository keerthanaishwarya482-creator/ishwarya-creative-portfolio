import { z } from "zod";
export const chatSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(1000) })).min(1).max(12),
}).refine((value) => value.messages.at(-1)?.role === "user", "A visitor question is required.");
export type ChatMessage = z.infer<typeof chatSchema>["messages"][number];
