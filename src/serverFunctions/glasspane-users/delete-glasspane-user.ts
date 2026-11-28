import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { DrizzleGlasspaneUserStorage } from "@/domain/glasspane-users/glasspane-users";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const deleteGlasspaneUserInputSchema = z.object({
    userId: z.string().min(1),
});

export const deleteGlasspaneUserServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(deleteGlasspaneUserInputSchema)
    .handler(async ({ context: { extensionInstanceId }, data }) => {
        const users = new DrizzleGlasspaneUserStorage();
        const user = await users.getById(data.userId);
        if (!user) {
            throw new Error("Nutzer nicht gefunden.");
        }

        const instances = new DrizzleGlasspaneInstanceStorage();
        const instance = await instances.getById(user.glasspaneInstanceId);
        if (!instance || instance.extensionInstanceId !== extensionInstanceId) {
            throw new Error("Nutzer nicht gefunden.");
        }

        await users.delete(data.userId);
    });
