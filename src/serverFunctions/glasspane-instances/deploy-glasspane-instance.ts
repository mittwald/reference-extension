import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { deployGlasspaneInstance } from "@/domain/deployment/glasspane-deployment";
import { DrizzleFeedbackBackendStorage } from "@/domain/feedback-backends/feedback-backends";
import { DrizzleGlasspaneInstanceStorage } from "@/domain/glasspane-instances/glasspane-instances";
import { getEnvironmentVariables } from "@/env";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const deployGlasspaneInstanceInputSchema = z.object({
    instanceId: z.string().min(1),
});

export const deployGlasspaneInstanceServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(deployGlasspaneInstanceInputSchema)
    .handler(
        async ({ context: { mittwaldClient, extensionInstanceId }, data }) => {
            const env = getEnvironmentVariables();

            const instances = new DrizzleGlasspaneInstanceStorage();
            const instance = await instances.getById(data.instanceId);
            if (
                !instance ||
                instance.extensionInstanceId !== extensionInstanceId
            ) {
                throw new Error("Glasspane-Instanz nicht gefunden.");
            }

            if (!instance.targetUrl) {
                throw new Error(
                    "Target URL muss gesetzt sein, bevor die Instanz deployed werden kann.",
                );
            }
            if (!instance.glasspaneUrl) {
                throw new Error(
                    "Glasspane URL muss gesetzt sein, bevor die Instanz deployed werden kann.",
                );
            }

            const backends = new DrizzleFeedbackBackendStorage();
            const backend = await backends.getByInstanceId(data.instanceId);
            if (!backend) {
                throw new Error(
                    "Es muss ein Feedback Backend konfiguriert sein, bevor die Instanz deployed werden kann.",
                );
            }

            await deployGlasspaneInstance(mittwaldClient, extensionInstanceId, {
                instance,
                feedbackBackend: backend,
                image: env.GLASSPANE_IMAGE,
                containerPort: env.GLASSPANE_CONTAINER_PORT,
                jwtPublicKeyPem: env.GLASSPANE_JWT_PUBLIC_KEY,
            });

            const updated = await instances.update(data.instanceId, {
                deployedAt: new Date(),
            });

            return {
                deployedAt: updated.deployedAt?.toISOString() ?? null,
            };
        },
    );
