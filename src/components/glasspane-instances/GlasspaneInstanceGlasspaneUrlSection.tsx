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
import { GlasspaneUrlModal } from "@/components/glasspane-instances/GlasspaneUrlModal.tsx";
import type { GlasspaneInstance } from "@/db/schema";

interface GlasspaneInstanceGlasspaneUrlSectionProps {
    instance: GlasspaneInstance;
}

export const GlasspaneInstanceGlasspaneUrlSection = ({
    instance,
}: GlasspaneInstanceGlasspaneUrlSectionProps) => {
    const overlayController = useOverlayController("Modal");

    return (
        <Section>
            <Header>
                <Heading>Glasspane URL</Heading>
                <GlasspaneUrlModal
                    instance={instance}
                    controller={overlayController}
                />
                <Action action={overlayController.open}>
                    <Button>Anpassen</Button>
                </Action>
            </Header>

            {!instance.glasspaneUrl && (
                <Text>
                    Es wurde noch keine Glasspane URL konfiguriert. Wähle eine
                    Domain aus deinem Projekt aus oder lege eine neue Subdomain
                    an, unter der deine Glasspane-Instanz erreichbar sein soll.
                </Text>
            )}

            {instance.glasspaneUrl && (
                <>
                    <Text>
                        Unter dieser URL ist deine Glasspane-Instanz
                        erreichbar.
                    </Text>
                    <ColumnLayout>
                        <LabeledValue>
                            <Label>URL</Label>
                            <Content>
                                <InlineCode>
                                    https://{instance.glasspaneUrl}
                                </InlineCode>
                            </Content>
                            <CopyButton
                                text={`https://${instance.glasspaneUrl}`}
                            />
                        </LabeledValue>
                    </ColumnLayout>
                </>
            )}
        </Section>
    );
};
