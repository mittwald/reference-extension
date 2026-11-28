import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { DrizzleGlasspaneUserStorage } from "@/domain/glasspane-users/glasspane-users";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const listGlasspaneUsersInputSchema = z.object({
    instanceId: z.string().min(1),
});

export const listGlasspaneUsersServerFunction = createServerFn({
    method: "GET",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(listGlasspaneUsersInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const instances = new DrizzleGlasspaneInstanceStorage();
        const instance = await instances.getById(data.instanceId);
        if (!instance || instance.extensionInstanceId !== extensionInstanceId) {
            throw new Error("Glasspane-Instanz nicht gefunden.");
        }

        const users = new DrizzleGlasspaneUserStorage();
        return await users.listByInstance(data.instanceId);
    });
