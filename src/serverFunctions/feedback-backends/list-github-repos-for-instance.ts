import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleFeedbackBackendStorage } from "@/domain/feedback-backends/feedback-backends";
import { listGithubRepos } from "@/domain/feedback-backends/github";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const listGithubReposForInstanceInputSchema = z.object({
    instanceId: z.string().min(1),
});

export const listGithubReposForInstanceServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(listGithubReposForInstanceInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const instances = new DrizzleGlasspaneInstanceStorage();
        const instance = await instances.getById(data.instanceId);
        if (!instance || instance.extensionInstanceId !== extensionInstanceId) {
            throw new Error("Glasspane instance not found");
        }

        const backends = new DrizzleFeedbackBackendStorage();
        const backend = await backends.getByInstanceId(data.instanceId);
        if (!backend || backend.type !== "github") {
            throw new Error(
                "No GitHub feedback backend configured for this instance",
            );
        }

        return await listGithubRepos(backend.pat);
    });
