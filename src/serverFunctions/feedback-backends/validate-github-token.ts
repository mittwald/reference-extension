import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import {
    GithubRateLimitError,
    GithubTokenInvalidError,
    validateGithubPat,
} from "@/domain/feedback-backends/github";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const validateGithubTokenInputSchema = z.object({
    pat: z.string().min(1),
});

export type ValidateGithubTokenResult =
    | {
          valid: true;
          login: string;
          avatarUrl: string;
          tokenExpiresAt: string | null;
          classicScopes: string[] | null;
      }
    | {
          valid: false;
          reason: "invalid-token" | "rate-limit";
      };

export const validateGithubTokenServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(validateGithubTokenInputSchema)
    .handler(async ({ data }) => {
        try {
            const result = await validateGithubPat(data.pat);
            const success: ValidateGithubTokenResult = {
                valid: true,
                login: result.user.login,
                avatarUrl: result.user.avatarUrl,
                tokenExpiresAt: result.tokenExpiresAt?.toISOString() ?? null,
                classicScopes: result.classicScopes,
            };
            return success;
        } catch (err) {
            if (err instanceof GithubTokenInvalidError) {
                const invalid: ValidateGithubTokenResult = {
                    valid: false,
                    reason: "invalid-token",
                };
                return invalid;
            }
            if (err instanceof GithubRateLimitError) {
                const invalid: ValidateGithubTokenResult = {
                    valid: false,
                    reason: "rate-limit",
                };
                return invalid;
            }
            console.error("validateGithubToken failed:", err);
            throw err;
        }
    });
