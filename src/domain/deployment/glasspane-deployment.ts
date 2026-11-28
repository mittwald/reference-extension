import { assertStatus, type MittwaldAPIV2Client } from "@mittwald/api-client";
import type { GlasspaneInstance } from "@/db/schema";
import type { FeedbackBackend } from "@/domain/feedback-backends/feedback-backends";
import { PermissionsInsufficientError } from "@/global-errors.ts";

export interface DeploymentInput {
    instance: GlasspaneInstance;
    feedbackBackend: FeedbackBackend;
    image: string;
    containerPort: string;
    /** PEM-encoded RSA public key (SPKI) used by the container to verify magic-link JWTs. */
    jwtPublicKeyPem: string;
}

/**
 * Builds a stack service name that is unique per Glasspane instance and safe
 * as a docker-compose / DNS identifier (lowercase alphanumeric with dashes).
 */
function buildServiceName(instanceId: string): string {
    const shortId = instanceId.replace(/-/g, "").slice(0, 12).toLowerCase();
    return `glasspane-${shortId}`;
}

export async function deployGlasspaneInstance(
    mittwaldClient: MittwaldAPIV2Client,
    extensionInstanceId: string,
    input: DeploymentInput,
): Promise<void> {
    // In the current mStudio architecture there is exactly one stack per
    // project and its id equals the project id.
    const stackId = input.instance.projectId;
    const serviceName = buildServiceName(input.instance.id);
    const portProtocol = `${input.containerPort}/TCP`;

    // PATCH (updateStack) is used instead of PUT (declareStack) so that other
    // services in the shared project stack are not wiped by this deploy.
    const updateResponse = await mittwaldClient.container.updateStack({
        stackId,
        data: {
            services: {
                [serviceName]: {
                    image: input.image,
                    description: `Glasspane instance ${input.instance.id}`,
                    environment: buildEnvironment(input),
                    ports: [portProtocol],
                },
            },
        },
    });
    if (updateResponse.status === 403) {
        throw new PermissionsInsufficientError(extensionInstanceId);
    }
    assertStatus(updateResponse, 200);

    const service = updateResponse.data.services?.find(
        (s) => s.serviceName === serviceName,
    );
    if (!service) {
        throw new Error(
            "Container-Service wurde nicht erstellt. Bitte später erneut versuchen.",
        );
    }
    const serviceId = service.id;

    if (!input.instance.glasspaneUrl) {
        throw new Error("Glasspane URL muss gesetzt sein.");
    }
    const ingressesResponse = await mittwaldClient.domain.ingressListIngresses({
        queryParameters: { projectId: input.instance.projectId },
    });
    assertStatus(ingressesResponse, 200);

    const ingress = ingressesResponse.data.find(
        (i) => i.hostname === input.instance.glasspaneUrl,
    );
    if (!ingress) {
        throw new Error(
            `Ingress für Glasspane URL "${input.instance.glasspaneUrl}" nicht gefunden.`,
        );
    }

    const updateIngressResponse =
        await mittwaldClient.domain.ingressUpdateIngressPaths({
            ingressId: ingress.id,
            data: [
                {
                    path: "/",
                    target: {
                        container: {
                            id: serviceId,
                            portProtocol,
                        },
                    },
                },
            ],
        });
    assertStatus(updateIngressResponse, 204);
}

function buildEnvironment(input: DeploymentInput): Record<string, string> {
    const env: Record<string, string> = {
        GLASSPANE_INSTANCE_ID: input.instance.id,
        JWT_PUBLIC_KEY: input.jwtPublicKeyPem,
    };

    if (input.instance.targetUrl) {
        env.TARGET_URL = `https://${input.instance.targetUrl}`;
    }
    if (input.instance.glasspaneUrl) {
        env.GLASSPANE_URL = `https://${input.instance.glasspaneUrl}`;
    }

    if (input.feedbackBackend.type === "github") {
        env.FEEDBACK_BACKEND_TYPE = "github";
        env.GITHUB_TOKEN = input.feedbackBackend.pat;
        env.GITHUB_REPO_FULL_NAME = input.feedbackBackend.repoFullName;
        env.GITHUB_REPO_ID = input.feedbackBackend.repoId;
    }

    return env;
}
