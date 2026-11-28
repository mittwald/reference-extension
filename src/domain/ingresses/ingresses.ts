import {
    assertStatus,
    type MittwaldAPIV2,
    type MittwaldAPIV2Client,
} from "@mittwald/api-client";
import { PermissionsInsufficientError } from "@/global-errors.ts";

export type Ingress = MittwaldAPIV2.Components.Schemas.IngressIngress;

export async function listIngresses(
    mittwaldClient: MittwaldAPIV2Client,
    extensionInstanceId: string,
    projectId: string,
): Promise<Ingress[]> {
    const response = await mittwaldClient.domain.ingressListIngresses({
        queryParameters: { projectId },
    });
    if (response.status === 403) {
        throw new PermissionsInsufficientError(extensionInstanceId);
    }
    assertStatus(response, 200);

    return response.data;
}

export interface CreateIngressInput {
    projectId: string;
    hostname: string;
}

export interface CreateIngressResult {
    id: string;
    hostname: string;
}

export async function createIngress(
    mittwaldClient: MittwaldAPIV2Client,
    extensionInstanceId: string,
    input: CreateIngressInput,
): Promise<CreateIngressResult> {
    const response = await mittwaldClient.domain.ingressCreateIngress({
        data: {
            projectId: input.projectId,
            hostname: input.hostname,
            paths: [{ path: "/", target: { useDefaultPage: true } }],
        },
    });
    if (response.status === 403) {
        throw new PermissionsInsufficientError(extensionInstanceId);
    }
    assertStatus(response, 201);

    return { id: response.data.id, hostname: input.hostname };
}
