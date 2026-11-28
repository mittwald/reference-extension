import {
    Header,
    Heading,
    Label,
    Option,
    Section,
    Select,
    Text,
} from "@mittwald/flow-remote-react-components";
import { type Key, useState } from "react";
import { ConfiguredGithubBackendView } from "@/components/feedback-backends/ConfiguredGithubBackendView.tsx";
import { GithubFeedbackBackendConfigurator } from "@/components/feedback-backends/GithubFeedbackBackendConfigurator.tsx";
import type { FeedbackBackendType } from "@/db/schema";
import { FeedbackBackendsClientGhost } from "@/ghosts.ts";

interface FeedbackBackendSectionProps {
    instanceId: string;
}

export const FeedbackBackendSection = ({
    instanceId,
}: FeedbackBackendSectionProps) => {
    const backend = FeedbackBackendsClientGhost.getBackend({
        data: { instanceId },
    }).use();

    const { invalidate } = FeedbackBackendsClientGhost.getBackend({
        data: { instanceId },
    }).useGhost();

    const [isEditing, setIsEditing] = useState(false);
    const [selectedType, setSelectedType] =
        useState<FeedbackBackendType | null>(null);

    if (backend && !isEditing) {
        return (
            <ConfiguredGithubBackendView
                instanceId={instanceId}
                backend={backend}
                onEdit={() => setIsEditing(true)}
            />
        );
    }

    const handleSaved = async () => {
        await invalidate();
        setIsEditing(false);
        setSelectedType(null);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setSelectedType(null);
    };

    const effectiveType: FeedbackBackendType | null =
        backend && isEditing ? "github" : selectedType;

    const canCancel = backend !== null || selectedType !== null;

    return (
        <Section>
            <Header>
                <Heading>Feedback Backend</Heading>
            </Header>
            <Text>
                Wähle das Backend aus, in dem die Glasspane-Instanz Feedback als
                Issues anlegen soll. Ohne konfiguriertes Backend kann Glasspane
                nicht deployed werden.
            </Text>
            <Select
                selectedKey={effectiveType}
                onSelectionChange={(key: Key | null) =>
                    setSelectedType(
                        (key?.toString() as FeedbackBackendType) ?? null,
                    )
                }
                placeholder="Backend auswählen..."
                isDisabled={backend !== null && isEditing}
                isRequired
            >
                <Label>Backend-Typ</Label>
                <Option key="github" value="github">
                    GitHub
                </Option>
            </Select>

            {effectiveType === "github" && (
                <GithubFeedbackBackendConfigurator
                    instanceId={instanceId}
                    onSaved={handleSaved}
                    onCancel={canCancel ? handleCancel : undefined}
                />
            )}
        </Section>
    );
};
