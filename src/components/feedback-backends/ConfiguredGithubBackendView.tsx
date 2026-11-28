import {
    Alert,
    Button,
    ColumnLayout,
    Content,
    Header,
    Heading,
    InlineCode,
    Label,
    LabeledValue,
    Link,
    Section,
    Text,
    useOverlayController,
} from "@mittwald/flow-remote-react-components";
import { DeleteFeedbackBackendModal } from "@/components/feedback-backends/DeleteFeedbackBackendModal.tsx";
import type { FeedbackBackendView } from "@/serverFunctions/feedback-backends/get-feedback-backend";

interface ConfiguredGithubBackendViewProps {
    instanceId: string;
    backend: Extract<FeedbackBackendView, { type: "github" }>;
    onEdit: () => void;
}

const expiryWarningThresholdMs = 7 * 24 * 60 * 60 * 1000;

export const ConfiguredGithubBackendView = ({
    instanceId,
    backend,
    onEdit,
}: ConfiguredGithubBackendViewProps) => {
    const deleteController = useOverlayController("Modal");

    const expiresAt = backend.tokenExpiresAt
        ? new Date(backend.tokenExpiresAt)
        : null;
    const now = Date.now();
    const isExpired = expiresAt !== null && expiresAt.getTime() <= now;
    const isExpiringSoon =
        expiresAt !== null &&
        !isExpired &&
        expiresAt.getTime() - now <= expiryWarningThresholdMs;

    return (
        <Section>
            <Header>
                <Heading>GitHub Feedback Backend</Heading>
                <Button onPress={onEdit}>Neu konfigurieren</Button>
                <Button
                    color="danger"
                    variant="soft"
                    onPress={deleteController.open}
                >
                    Entfernen
                </Button>
            </Header>

            <DeleteFeedbackBackendModal
                instanceId={instanceId}
                controller={deleteController}
            />

            <Text>
                Feedback aus dieser Glasspane-Instanz wird als Issue im
                verbundenen Repository angelegt.
            </Text>

            <ColumnLayout>
                <LabeledValue>
                    <Label>Repository</Label>
                    <Content>
                        <Link
                            href={`https://github.com/${backend.repoFullName}`}
                            target="_blank"
                            rel="noreferrer noopener"
                        >
                            {backend.repoFullName}
                        </Link>
                    </Content>
                </LabeledValue>
                <LabeledValue>
                    <Label>Token</Label>
                    <Content>
                        <InlineCode>
                            {"•".repeat(8)}
                            {backend.patLastFour}
                        </InlineCode>
                    </Content>
                </LabeledValue>
                {expiresAt && (
                    <LabeledValue>
                        <Label>Token läuft ab</Label>
                        <Content>
                            <Text>{expiresAt.toLocaleDateString("de-DE")}</Text>
                        </Content>
                    </LabeledValue>
                )}
            </ColumnLayout>

            {isExpired && (
                <Alert status="danger">
                    <Heading>Token abgelaufen</Heading>
                    <Text>
                        Das gespeicherte Token ist abgelaufen. Bitte erzeuge ein
                        neues Token und konfiguriere das Backend neu.
                    </Text>
                </Alert>
            )}

            {isExpiringSoon && (
                <Alert status="warning">
                    <Heading>Token läuft bald ab</Heading>
                    <Text>
                        Das gespeicherte Token läuft in weniger als 7 Tagen ab.
                        Erzeuge rechtzeitig ein neues Token, um Ausfälle zu
                        vermeiden.
                    </Text>
                </Alert>
            )}
        </Section>
    );
};
