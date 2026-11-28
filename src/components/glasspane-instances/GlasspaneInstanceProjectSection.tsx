import {
    Heading,
    Link,
    Section,
    Text,
} from "@mittwald/flow-remote-react-components";
import type { ProjectProject } from "@/domain/projects/projects";

interface GlasspaneInstanceProjectSectionProps {
    project?: ProjectProject;
}

export const GlasspaneInstanceProjectSection = ({
    project,
}: GlasspaneInstanceProjectSectionProps) => {
    if (!project) {
        return (
            <Section>
                <Heading>Projekt</Heading>
                <Text>
                    Das zugehörige Projekt konnte nicht gefunden werden.
                </Text>
            </Section>
        );
    }

    return (
        <Section>
            <Heading>Projekt</Heading>
            <Text>
                Diese Glasspane-Instanz ist dem Projekt{" "}
                <Link href={`/app/projects/${project.id}/dashboard`}>
                    {project.description}
                </Link>{" "}
                zugeordnet.
            </Text>
        </Section>
    );
};
