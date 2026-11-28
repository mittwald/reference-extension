import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleFeedbackBackendStorage } from "@/domain/feedback-backends/feedback-backends";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const deleteFeedbackBackendInputSchema = z.object({
    instanceId: z.string().min(1),
});

export const deleteFeedbackBackendServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(deleteFeedbackBackendInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const instances = new DrizzleGlasspaneInstanceStorage();
        const instance = await instances.getById(data.instanceId);
        if (!instance || instance.extensionInstanceId !== extensionInstanceId) {
            throw new Error("Glasspane instance not found");
        }

        const backends = new DrizzleFeedbackBackendStorage();
        await backends.deleteByInstanceId(data.instanceId);
    });
