import {
    ActionGroup,
    Avatar,
    Button,
    Heading,
    IconSearch,
    IllustratedMessage,
    Initials,
    Text,
    typedList,
} from "@mittwald/flow-remote-react-components";
import { useNavigate } from "@tanstack/react-router";
import type { GlasspaneInstance } from "@/db/schema";
import type { ProjectProject } from "@/domain/projects/projects";
import {
    GlasspaneInstancesClientGhost,
    ProjectsClientGhost,
} from "@/ghosts.ts";
import { CreateGlasspaneInstanceModal } from "./CreateGlasspaneInstanceModal.tsx";
import { GlasspaneInstanceItem } from "./GlasspaneInstanceItem.tsx";

const GlasspaneInstanceList = typedList<GlasspaneInstance>();

function initialsOf(project: ProjectProject | undefined): string {
    const source = project?.description?.trim();
    if (!source) return "?";
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const GlasspaneInstancesView = () => {
    const instances = GlasspaneInstancesClientGhost.getInstances().use();
    const projects = ProjectsClientGhost.listProjects().use();
    const navigate = useNavigate();

    const projectsById = new Map(
        projects.map((project) => [project.id, project]),
    );

    if (instances.length === 0) {
        return (
            <IllustratedMessage>
                <IconSearch />
                <Heading>Keine Instanzen</Heading>
                <Text>
                    Du hast noch keine Glasspane-Instanz angelegt. Erstelle
                    eine, um Feedback für ein Projekt zu sammeln.
                </Text>
                <CreateGlasspaneInstanceModal>
                    <Button>Instanz erstellen</Button>
                </CreateGlasspaneInstanceModal>
            </IllustratedMessage>
        );
    }

    const goToDetails = (instance: GlasspaneInstance) => {
        void navigate({
            to: "/instances/$instanceId",
            params: { instanceId: instance.id },
        });
    };

    const textValueFor = (instance: GlasspaneInstance) => {
        const project = projectsById.get(instance.projectId);
        return [
            project?.description,
            instance.targetUrl,
            instance.glasspaneUrl,
        ]
            .filter(Boolean)
            .join(" ");
    };

    return (
        <GlasspaneInstanceList.List
            batchSize={10}
            aria-label="Glasspane Instanzen"
            onAction={goToDetails}
            defaultViewMode="list"
            getItemId={(instance) => instance.id}
        >
            <GlasspaneInstanceList.StaticData data={instances} />
            <ActionGroup>
                <CreateGlasspaneInstanceModal>
                    <Button color="accent">Instanz erstellen</Button>
                </CreateGlasspaneInstanceModal>
            </ActionGroup>
            <GlasspaneInstanceList.Search />

            <GlasspaneInstanceList.Item textValue={textValueFor}>
                {(instance) => {
                    const project = projectsById.get(instance.projectId);
                    return (
                        <GlasspaneInstanceList.ItemView>
                            <Avatar color="blue">
                                <Initials>{initialsOf(project)}</Initials>
                            </Avatar>
                            <GlasspaneInstanceItem
                                instance={instance}
                                project={project}
                            />
                        </GlasspaneInstanceList.ItemView>
                    );
                }}
            </GlasspaneInstanceList.Item>
        </GlasspaneInstanceList.List>
    );
};
