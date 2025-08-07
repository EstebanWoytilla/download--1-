
/**
 * @fileOverview Shared Zod schema and type definitions for chat messages.
 *
 * - ChatMessageSchema - The Zod schema for a single chat message.
 * - ChatMessage - The type for a single chat message.
 */
import {z} from 'zod';

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// Note: MaxOutputTokens is not directly part of ChatMessage,
// but flows using chat might need it in their main input.
// This file is just for the ChatMessage type itself.

