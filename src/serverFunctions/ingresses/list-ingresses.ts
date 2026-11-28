import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { listIngresses } from "@/domain/ingresses/ingresses";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const listIngressesInputSchema = z.object({
    projectId: z.string().min(1),
});

export const listIngressesServerFunction = createServerFn({
    method: "GET",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(listIngressesInputSchema)
    .handler(
        async ({ context: { mittwaldClient, extensionInstanceId }, data }) => {
            return await listIngresses(
                mittwaldClient,
                extensionInstanceId,
                data.projectId,
            );
        },
    );
