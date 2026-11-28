import { createServerFn } from "@tanstack/react-start";
import { listProjects } from "@/domain/projects/projects";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const listProjectsServerFunction = createServerFn({
    method: "GET",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .handler(
        async ({
            context: { mittwaldClient, extensionInstanceId, contextId },
        }) => {
            return await listProjects(
                mittwaldClient,
                extensionInstanceId,
                contextId,
            );
        },
    );
