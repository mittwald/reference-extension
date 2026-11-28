import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleFeedbackBackendStorage } from "@/domain/feedback-backends/feedback-backends";
import {
    GithubRateLimitError,
    GithubTokenInvalidError,
    validateGithubPat,
} from "@/domain/feedback-backends/github";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const saveGithubFeedbackBackendInputSchema = z.object({
    instanceId: z.string().min(1),
    pat: z.string().min(1),
    repoFullName: z.string().min(1),
    repoId: z.string().min(1),
});

export interface SavedGithubFeedbackBackend {
    type: "github";
    id: string;
    repoFullName: string;
    repoId: string;
    patLastFour: string;
    tokenExpiresAt: string | null;
}

export const saveGithubFeedbackBackendServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(saveGithubFeedbackBackendInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const instances = new DrizzleGlasspaneInstanceStorage();
        const instance = await instances.getById(data.instanceId);
        if (!instance || instance.extensionInstanceId !== extensionInstanceId) {
            throw new Error("Glasspane instance not found");
        }

        let tokenExpiresAt: Date | null;
        try {
            const validation = await validateGithubPat(data.pat);
            tokenExpiresAt = validation.tokenExpiresAt;
        } catch (err) {
            if (err instanceof GithubTokenInvalidError) {
                throw new Error(
                    "GitHub token is invalid or has insufficient permissions",
                );
            }
            if (err instanceof GithubRateLimitError) {
                throw new Error("GitHub API rate limit exceeded");
            }
            throw err;
        }

        const backends = new DrizzleFeedbackBackendStorage();
        const saved = await backends.upsertGithub({
            glasspaneInstanceId: data.instanceId,
            pat: data.pat,
            repoFullName: data.repoFullName,
            repoId: data.repoId,
            tokenExpiresAt,
        });

        const result: SavedGithubFeedbackBackend = {
            type: "github",
            id: saved.id,
            repoFullName: saved.repoFullName,
            repoId: saved.repoId,
            patLastFour: data.pat.slice(-4),
            tokenExpiresAt: tokenExpiresAt?.toISOString() ?? null,
        };
        return result;
    });
