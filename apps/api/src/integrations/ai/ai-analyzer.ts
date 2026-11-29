import OpenAI from "openai";
import type { Env } from "@/config/env";
import { AiAnalysisError } from "./ai-analysis-error";
import { formatAnalysisText } from "./format-analysis";
import {
  buildUserMessage,
  SYSTEM_PROMPT,
  type AnalysisPromptInput,
} from "./analysis-prompt";

export const MAX_COMPLETION_TOKENS = 1500;
export const ANALYSIS_TEMPERATURE = 0.2;

export type AnalyzeDocumentInput = AnalysisPromptInput;

export interface DocumentAnalyzer {
  analyze(input: AnalyzeDocumentInput): Promise<string>;
}

type AiSettings = Pick<
  Env,
  "AI_API_KEY" | "AI_BASE_URL" | "AI_MODEL" | "AI_TIMEOUT_MS"
>;

export function createAiClient(env: AiSettings): OpenAI {
  return new OpenAI({
    apiKey: env.AI_API_KEY,
    baseURL: env.AI_BASE_URL,
    timeout: env.AI_TIMEOUT_MS,
    maxRetries: 0,
  });
}

function toAiAnalysisError(error: unknown): AiAnalysisError {
  if (error instanceof AiAnalysisError) {
    return error;
  }

  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return new AiAnalysisError("AI_TIMEOUT", error);
  }

  if (error instanceof OpenAI.RateLimitError) {
    return new AiAnalysisError("AI_RATE_LIMIT", error);
  }

  return new AiAnalysisError("AI_ERROR", error);
}

export function createAiAnalyzer(
  env: AiSettings,
  client: OpenAI = createAiClient(env),
): DocumentAnalyzer {
  return {
    async analyze(input: AnalyzeDocumentInput): Promise<string> {
      try {
        const completion = await client.chat.completions.create({
          model: env.AI_MODEL,
          temperature: ANALYSIS_TEMPERATURE,
          max_completion_tokens: MAX_COMPLETION_TOKENS,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: buildUserMessage(input) },
          ],
        });

        const content = formatAnalysisText(
          completion.choices[0]?.message.content ?? "",
        );

        if (!content) {
          throw new AiAnalysisError(
            "AI_ERROR",
            new Error("AI provider returned an empty response"),
          );
        }

        return content;
      } catch (error) {
        throw toAiAnalysisError(error);
      }
    },
  };
}
