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
    Segment,
    SegmentedControl,
    Select,
    Text,
    TextField,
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

interface GlasspaneUrlModalProps {
    instance: GlasspaneInstance;
    controller: { close: () => void };
}

type Mode = "existing" | "new";

interface FormValues {
    mode: Mode;
    existingHostname: string;
    prefix: string;
    baseDomain: string;
}

export const GlasspaneUrlModal = ({
    instance,
    controller,
}: GlasspaneUrlModalProps) => {
    const ingresses = IngressesClientGhost.listIngresses({
        data: { projectId: instance.projectId },
    }).use();

    const { invalidate: invalidateIngresses } =
        IngressesClientGhost.listIngresses({
            data: { projectId: instance.projectId },
        }).useGhost();

    const { invalidate } = GlasspaneInstancesClientGhost.getInstance({
        data: { id: instance.id },
    }).useGhost();

    const { invalidate: invalidateList } =
        GlasspaneInstancesClientGhost.getInstances().useGhost();

    const form = useForm<FormValues>({
        defaultValues: {
            mode: "existing",
            existingHostname: instance.glasspaneUrl ?? "",
            prefix: "",
            baseDomain: "",
        },
    });

    const mode = form.watch("mode");
    const existingHostname = form.watch("existingHostname");
    const prefix = form.watch("prefix");
    const baseDomain = form.watch("baseDomain");

    const [RootError, handleSubmit] = useFormErrorHandling(
        form,
        async (values: FormValues) => {
            let hostname: string;

            if (values.mode === "new") {
                const created = await IngressesClientGhost.createIngress({
                    data: {
                        projectId: instance.projectId,
                        hostname: `${values.prefix}.${values.baseDomain}`,
                    },
                });
                void invalidateIngresses();
                hostname = created.hostname;
            } else {
                hostname = values.existingHostname;
            }

            await GlasspaneInstancesClientGhost.updateInstance({
                data: {
                    id: instance.id,
                    glasspaneUrl: hostname,
                },
            });
            void invalidate();
            void invalidateList();
            controller.close();
        },
    );

    return (
        <Modal controller={controller}>
            <Heading>Glasspane URL auswählen</Heading>
            <Content>
                <Text>
                    Wähle eine Domain aus, unter der deine Glasspane-Instanz
                    erreichbar sein soll. Nutzer rufen diese URL auf; Glasspane
                    leitet die Anfragen an die Target URL weiter.
                </Text>
                <Form form={form} onSubmit={handleSubmit}>
                    <Section>
                        <SegmentedControl
                            value={mode}
                            onChange={(value: string) =>
                                form.setValue("mode", value as Mode)
                            }
                        >
                            <Segment value="existing">
                                Vorhandene auswählen
                            </Segment>
                            <Segment value="new">Neue Subdomain anlegen</Segment>
                        </SegmentedControl>

                        {mode === "existing" && (
                            <Select
                                selectedKey={existingHostname || null}
                                onSelectionChange={(key: Key | null) =>
                                    form.setValue(
                                        "existingHostname",
                                        key?.toString() ?? "",
                                    )
                                }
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
                        )}

                        {mode === "new" && (
                            <>
                                <TextField
                                    value={prefix}
                                    onChange={(value: string) =>
                                        form.setValue("prefix", value)
                                    }
                                >
                                    <Label>Subdomain-Präfix</Label>
                                </TextField>
                                <Select
                                    selectedKey={baseDomain || null}
                                    onSelectionChange={(key: Key | null) =>
                                        form.setValue(
                                            "baseDomain",
                                            key?.toString() ?? "",
                                        )
                                    }
                                >
                                    <Label>Basis-Domain</Label>
                                    {ingresses.map((ingress) => (
                                        <Option
                                            key={ingress.hostname}
                                            value={ingress.hostname}
                                        >
                                            {ingress.hostname}
                                        </Option>
                                    ))}
                                </Select>
                                {prefix && baseDomain && (
                                    <Text>
                                        Neue Domain: {prefix}.{baseDomain}
                                    </Text>
                                )}
                            </>
                        )}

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
