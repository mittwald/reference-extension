import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { DrizzleGlasspaneUserStorage } from "@/domain/glasspane-users/glasspane-users";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const createGlasspaneUserInputSchema = z.object({
    instanceId: z.string().min(1),
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
});

export const createGlasspaneUserServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(createGlasspaneUserInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const instances = new DrizzleGlasspaneInstanceStorage();
        const instance = await instances.getById(data.instanceId);
        if (!instance || instance.extensionInstanceId !== extensionInstanceId) {
            throw new Error("Glasspane-Instanz nicht gefunden.");
        }

        const users = new DrizzleGlasspaneUserStorage();
        return await users.create({
            glasspaneInstanceId: data.instanceId,
            firstName: data.firstName,
            lastName: data.lastName,
        });
    });
