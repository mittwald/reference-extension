import {
    Action,
    ContextMenu,
    Heading,
    IconDelete,
    MenuItem,
    Text,
} from "@mittwald/flow-remote-react-components";
import { useErrorBoundary } from "react-error-boundary";
import type { GlasspaneInstance } from "@/db/schema";
import type { ProjectProject } from "@/domain/projects/projects";
import { GlasspaneInstancesClientGhost } from "@/ghosts.ts";

interface GlasspaneInstanceItemProps {
    instance: GlasspaneInstance;
    project?: ProjectProject;
}

export const GlasspaneInstanceItem = ({
    instance,
    project,
}: GlasspaneInstanceItemProps) => {
    const { invalidate } =
        GlasspaneInstancesClientGhost.getInstances().useGhost();
    const { showBoundary } = useErrorBoundary();

    const handleDelete = async () => {
        try {
            await GlasspaneInstancesClientGhost.deleteInstance({
                data: { id: instance.id },
            });
            void invalidate();
        } catch (error) {
            showBoundary(error);
        }
    };

    return (
        <>
            <Heading>{project?.description ?? instance.projectId}</Heading>
            <Text>{instance.targetUrl ?? "Noch nicht konfiguriert"}</Text>
            <ContextMenu>
                <Action action={handleDelete}>
                    <MenuItem>
                        <IconDelete />
                        Entfernen
                    </MenuItem>
                </Action>
            </ContextMenu>
        </>
    );
};
