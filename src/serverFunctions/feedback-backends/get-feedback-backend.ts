import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleFeedbackBackendStorage } from "@/domain/feedback-backends/feedback-backends";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const getFeedbackBackendInputSchema = z.object({
    instanceId: z.string().min(1),
});

export type FeedbackBackendView = {
    type: "github";
    id: string;
    repoFullName: string;
    repoId: string;
    patLastFour: string;
    tokenExpiresAt: string | null;
} | null;

export const getFeedbackBackendServerFunction = createServerFn({
    method: "GET",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(getFeedbackBackendInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const instances = new DrizzleGlasspaneInstanceStorage();
        const instance = await instances.getById(data.instanceId);
        if (!instance || instance.extensionInstanceId !== extensionInstanceId) {
            throw new Error("Glasspane instance not found");
        }

        const backends = new DrizzleFeedbackBackendStorage();
        const backend = await backends.getByInstanceId(data.instanceId);
        if (!backend) {
            const empty: FeedbackBackendView = null;
            return empty;
        }

        if (backend.type === "github") {
            const view: FeedbackBackendView = {
                type: "github",
                id: backend.id,
                repoFullName: backend.repoFullName,
                repoId: backend.repoId,
                patLastFour: backend.pat.slice(-4),
                tokenExpiresAt: backend.tokenExpiresAt?.toISOString() ?? null,
            };
            return view;
        }
        const empty: FeedbackBackendView = null;
        return empty;
    });
