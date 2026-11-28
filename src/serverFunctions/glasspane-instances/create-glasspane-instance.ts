import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const createGlasspaneInstanceInputSchema = z.object({
    projectId: z.string().min(1),
});

export const createGlasspaneInstanceServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(createGlasspaneInstanceInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const storage = new DrizzleGlasspaneInstanceStorage();
        return await storage.create({
            extensionInstanceId,
            projectId: data.projectId,
        });
    });
