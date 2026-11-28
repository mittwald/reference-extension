import {
    Alert,
    Button,
    Header,
    Heading,
    Section,
    Text,
} from "@mittwald/flow-remote-react-components";
import { useState } from "react";
import type { GlasspaneInstance } from "@/db/schema";
import {
    FeedbackBackendsClientGhost,
    GlasspaneInstancesClientGhost,
} from "@/ghosts.ts";

interface GlasspaneInstanceDeploymentSectionProps {
    instance: GlasspaneInstance;
}

export const GlasspaneInstanceDeploymentSection = ({
    instance,
}: GlasspaneInstanceDeploymentSectionProps) => {
    const backend = FeedbackBackendsClientGhost.getBackend({
        data: { instanceId: instance.id },
    }).use();

    const { invalidate: invalidateInstance } =
        GlasspaneInstancesClientGhost.getInstance({
            data: { id: instance.id },
        }).useGhost();

    const { invalidate: invalidateList } =
        GlasspaneInstancesClientGhost.getInstances().useGhost();

    const [isDeploying, setIsDeploying] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const missingRequirements: string[] = [];
    if (!instance.targetUrl) missingRequirements.push("Target URL");
    if (!instance.glasspaneUrl) missingRequirements.push("Glasspane URL");
    if (!backend) missingRequirements.push("Feedback Backend");

    const canDeploy = missingRequirements.length === 0 && !isDeploying;
    const isRedeployment = instance.deployedAt !== null;

    const handleDeploy = async () => {
        setIsDeploying(true);
        setError(null);
        try {
            await GlasspaneInstancesClientGhost.deployInstance({
                data: { instanceId: instance.id },
            });
            await Promise.all([invalidateInstance(), invalidateList()]);
        } catch (err) {
            console.error("Deployment failed:", err);
            setError(err instanceof Error ? err.message : "Unbekannter Fehler");
        } finally {
            setIsDeploying(false);
        }
    };

    return (
        <Section>
            <Header>
                <Heading>Deployment</Heading>
            </Header>

            <Text>
                Deployt die Glasspane-Instanz als Container. Das Deployment kann
                jederzeit erneut ausgeführt werden, um Konfigurationsänderungen
                anzuwenden oder manuelle Anpassungen am Container zu
                überschreiben.
            </Text>

            {instance.deployedAt && (
                <Text>
                    Zuletzt deployed am{" "}
                    {new Date(instance.deployedAt).toLocaleString("de-DE")}.
                </Text>
            )}

            {missingRequirements.length > 0 && (
                <Alert status="warning">
                    <Heading>Konfiguration unvollständig</Heading>
                    <Text>
                        Bitte konfiguriere zuerst:{" "}
                        {missingRequirements.join(", ")}.
                    </Text>
                </Alert>
            )}

            {error && (
                <Alert status="danger">
                    <Heading>Deployment fehlgeschlagen</Heading>
                    <Text>{error}</Text>
                </Alert>
            )}

            <Button
                onPress={handleDeploy}
                color="accent"
                isDisabled={!canDeploy}
            >
                {isDeploying
                    ? "Wird deployed..."
                    : isRedeployment
                      ? "Erneut deployen"
                      : "Deployen"}
            </Button>
        </Section>
    );
};
