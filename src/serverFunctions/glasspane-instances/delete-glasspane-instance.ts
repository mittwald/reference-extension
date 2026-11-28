import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const deleteGlasspaneInstanceInputSchema = z.object({
    id: z.string().min(1),
});

export const deleteGlasspaneInstanceServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(deleteGlasspaneInstanceInputSchema)
    .handler(async ({ data }) => {
        const storage = new DrizzleGlasspaneInstanceStorage();
        await storage.delete(data.id);
    });
