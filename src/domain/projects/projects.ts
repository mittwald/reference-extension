import {
    assertStatus,
    type MittwaldAPIV2,
    type MittwaldAPIV2Client,
} from "@mittwald/api-client";
import { PermissionsInsufficientError } from "@/global-errors.ts";

export type ProjectProject = MittwaldAPIV2.Components.Schemas.ProjectProject;

export async function listProjects(
    mittwaldClient: MittwaldAPIV2Client,
    extensionInstanceId: string,
    customerId: string,
): Promise<ProjectProject[]> {
    const response = await mittwaldClient.project.listProjects({
        queryParameters: { customerId },
    });
    if (response.status === 403) {
        throw new PermissionsInsufficientError(extensionInstanceId);
    }
    assertStatus(response, 200);

    return response.data;
}
