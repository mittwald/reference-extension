import {
    Action,
    ActionGroup,
    Button,
    Content,
    Heading,
    Label,
    Modal,
    Option,
    Section,
    Select,
    Text,
} from "@mittwald/flow-remote-react-components";
import { Form } from "@mittwald/flow-remote-react-components/react-hook-form";
import type { Key } from "react";
import { useForm } from "react-hook-form";
import type { GlasspaneInstance } from "@/db/schema";
import {
    GlasspaneInstancesClientGhost,
    IngressesClientGhost,
} from "@/ghosts.ts";
import { useFormErrorHandling } from "@/hooks/useFormErrorHandling.tsx";

interface TargetUrlModalProps {
    instance: GlasspaneInstance;
    controller: { close: () => void };
}

interface FormValues {
    targetUrl: string;
}

export const TargetUrlModal = ({
    instance,
    controller,
}: TargetUrlModalProps) => {
    const ingresses = IngressesClientGhost.listIngresses({
        data: { projectId: instance.projectId },
    }).use();

    const { invalidate } = GlasspaneInstancesClientGhost.getInstance({
        data: { id: instance.id },
    }).useGhost();

    const { invalidate: invalidateList } =
        GlasspaneInstancesClientGhost.getInstances().useGhost();

    const form = useForm<FormValues>({
        defaultValues: {
            targetUrl: instance.targetUrl ?? "",
        },
    });

    const selectedTargetUrl = form.watch("targetUrl");

    const [RootError, handleSubmit] = useFormErrorHandling(
        form,
        async (values: FormValues) => {
            await GlasspaneInstancesClientGhost.updateInstance({
                data: {
                    id: instance.id,
                    targetUrl: values.targetUrl,
                },
            });
            void invalidate();
            void invalidateList();
            controller.close();
        },
    );

    const handleSelectionChange = (key: Key | null) => {
        form.setValue("targetUrl", key?.toString() ?? "");
    };

    return (
        <Modal controller={controller}>
            <Heading>Target URL auswählen</Heading>
            <Content>
                <Text>
                    Wähle eine Domain aus deinem Projekt aus, die Glasspane als
                    Proxy verwenden soll.
                </Text>
                <Form form={form} onSubmit={handleSubmit}>
                    <Section>
                        <Select
                            selectedKey={selectedTargetUrl || null}
                            onSelectionChange={handleSelectionChange}
                        >
                            <Label>Domain</Label>
                            {ingresses.map((ingress) => (
                                <Option
                                    key={ingress.hostname}
                                    value={ingress.hostname}
                                >
                                    {ingress.hostname}
                                </Option>
                            ))}
                        </Select>
                        <RootError />
                        <ActionGroup>
                            <Action closeOverlay="Modal">
                                <Button color="secondary" variant="soft">
                                    Abbrechen
                                </Button>
                            </Action>
                            <Button type="submit" color="accent">
                                Speichern
                            </Button>
                        </ActionGroup>
                    </Section>
                </Form>
            </Content>
        </Modal>
    );
};
