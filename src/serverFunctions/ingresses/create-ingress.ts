import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { createIngress } from "@/domain/ingresses/ingresses";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const createIngressInputSchema = z.object({
    projectId: z.string().min(1),
    hostname: z.string().min(1),
});

export const createIngressServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(createIngressInputSchema)
    .handler(
        async ({ context: { mittwaldClient, extensionInstanceId }, data }) => {
            return await createIngress(mittwaldClient, extensionInstanceId, {
                projectId: data.projectId,
                hostname: data.hostname,
            });
        },
    );
