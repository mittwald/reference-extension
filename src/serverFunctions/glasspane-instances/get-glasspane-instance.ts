import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const getGlasspaneInstanceInputSchema = z.object({
    id: z.string().min(1),
});

export const getGlasspaneInstanceServerFunction = createServerFn({
    method: "GET",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(getGlasspaneInstanceInputSchema)
    .handler(async ({ data }) => {
        const storage = new DrizzleGlasspaneInstanceStorage();
        const instance = await storage.getById(data.id);
        if (!instance) {
            throw new Error("Glasspane instance not found");
        }
        return instance;
    });
