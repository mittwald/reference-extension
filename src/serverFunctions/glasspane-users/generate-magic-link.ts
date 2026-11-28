import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { DrizzleGlasspaneUserStorage } from "@/domain/glasspane-users/glasspane-users";
import { createMagicLink } from "@/domain/glasspane-users/magic-link";
import { getEnvironmentVariables } from "@/env";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

const MAX_EXPIRY_SECONDS = 60 * 60 * 24 * 365; // 1 year

export const generateMagicLinkInputSchema = z.object({
    userId: z.string().min(1),
    expiresInSeconds: z.number().int().positive().max(MAX_EXPIRY_SECONDS),
});

export const generateMagicLinkServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(generateMagicLinkInputSchema)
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

        if (!instance.glasspaneUrl) {
            throw new Error(
                "Die Glasspane-Instanz hat keine Glasspane URL — bitte zuerst konfigurieren und deployen.",
            );
        }
        if (!instance.deployedAt) {
            throw new Error("Die Glasspane-Instanz wurde noch nicht deployed.");
        }

        const env = getEnvironmentVariables();
        const magicLink = await createMagicLink({
            privateKeyPem: env.GLASSPANE_JWT_PRIVATE_KEY,
            user,
            instanceId: instance.id,
            glasspaneUrl: instance.glasspaneUrl,
            expiresInSeconds: data.expiresInSeconds,
        });

        return {
            url: magicLink.url,
            expiresAt: magicLink.expiresAt.toISOString(),
        };
    });
