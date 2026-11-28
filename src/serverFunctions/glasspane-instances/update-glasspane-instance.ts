import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const updateGlasspaneInstanceInputSchema = z.object({
    id: z.string().min(1),
    projectId: z.string().min(1).optional(),
    targetUrl: z.string().min(1).optional(),
    glasspaneUrl: z.string().min(1).optional(),
});

export const updateGlasspaneInstanceServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(updateGlasspaneInstanceInputSchema)
    .handler(async ({ data }) => {
        const storage = new DrizzleGlasspaneInstanceStorage();
        return await storage.update(data.id, {
            projectId: data.projectId,
            targetUrl: data.targetUrl,
            glasspaneUrl: data.glasspaneUrl,
        });
    });
