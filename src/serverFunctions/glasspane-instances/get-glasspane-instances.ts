import { createServerFn } from "@tanstack/react-start";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const getGlasspaneInstancesServerFunction = createServerFn({
    method: "GET",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .handler(async ({ context: { extensionInstanceId } }) => {
        const storage = new DrizzleGlasspaneInstanceStorage();
        return await storage.getByExtensionInstance(extensionInstanceId);
    });
