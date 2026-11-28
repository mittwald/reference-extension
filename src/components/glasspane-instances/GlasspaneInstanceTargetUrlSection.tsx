import {
    Action,
    Button,
    ColumnLayout,
    Content,
    CopyButton,
    Header,
    Heading,
    InlineCode,
    Label,
    LabeledValue,
    Section,
    Text,
    useOverlayController,
} from "@mittwald/flow-remote-react-components";
import { TargetUrlModal } from "@/components/glasspane-instances/TargetUrlModal.tsx";
import type { GlasspaneInstance } from "@/db/schema";

interface GlasspaneInstanceTargetUrlSectionProps {
    instance: GlasspaneInstance;
}

export const GlasspaneInstanceTargetUrlSection = ({
    instance,
}: GlasspaneInstanceTargetUrlSectionProps) => {
    const overlayController = useOverlayController("Modal");

    return (
        <Section>
            <Header>
                <Heading>Target URL</Heading>
                <TargetUrlModal
                    instance={instance}
                    controller={overlayController}
                />
                <Action action={overlayController.open}>
                    <Button>Anpassen</Button>
                </Action>
            </Header>

            {!instance.targetUrl && (
                <Text>
                    Es wurde noch keine Target URL konfiguriert. Wähle eine
                    Domain aus deinem Projekt aus, die Glasspane als Proxy
                    verwenden soll.
                </Text>
            )}

            {instance.targetUrl && (
                <>
                    <Text>
                        Glasspane leitet Anfragen an die folgende URL weiter.
                    </Text>
                    <ColumnLayout>
                        <LabeledValue>
                            <Label>URL</Label>
                            <Content>
                                <InlineCode>
                                    https://{instance.targetUrl}
                                </InlineCode>
                            </Content>
                            <CopyButton
                                text={`https://${instance.targetUrl}`}
                            />
                        </LabeledValue>
                    </ColumnLayout>
                </>
            )}
        </Section>
    );
};
