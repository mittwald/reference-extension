import {
    Action,
    ActionGroup,
    Button,
    ColumnLayout,
    Content,
    Heading,
    Label,
    Modal,
    Section,
    Text,
    TextField,
} from "@mittwald/flow-remote-react-components";
import { Form } from "@mittwald/flow-remote-react-components/react-hook-form";
import { useForm } from "react-hook-form";
import { GlasspaneUsersClientGhost } from "@/ghosts.ts";
import { useFormErrorHandling } from "@/hooks/useFormErrorHandling.tsx";

interface CreateGlasspaneUserModalProps {
    instanceId: string;
    controller: { close: () => void };
}

interface FormValues {
    firstName: string;
    lastName: string;
}

export const CreateGlasspaneUserModal = ({
    instanceId,
    controller,
}: CreateGlasspaneUserModalProps) => {
    const { invalidate } = GlasspaneUsersClientGhost.listUsers({
        data: { instanceId },
    }).useGhost();

    const form = useForm<FormValues>({
        defaultValues: { firstName: "", lastName: "" },
    });
    const firstName = form.watch("firstName");
    const lastName = form.watch("lastName");

    const [RootError, handleSubmit] = useFormErrorHandling(
        form,
        async (values: FormValues) => {
            await GlasspaneUsersClientGhost.createUser({
                data: {
                    instanceId,
                    firstName: values.firstName.trim(),
                    lastName: values.lastName.trim(),
                },
            });
            void invalidate();
            form.reset({ firstName: "", lastName: "" });
            controller.close();
        },
    );

    return (
        <Modal controller={controller}>
            <Heading>Nutzer anlegen</Heading>
            <Content>
                <Text>
                    Lege einen neuen Nutzer für diese Glasspane-Instanz an. Der
                    Name wird in den Magic-Link-Token eingebettet und an die
                    Glasspane-Instanz weitergegeben.
                </Text>
                <Form form={form} onSubmit={handleSubmit}>
                    <Section>
                        <ColumnLayout>
                            <TextField
                                value={firstName}
                                onChange={(value: string) =>
                                    form.setValue("firstName", value)
                                }
                                isRequired
                                autoFocus
                            >
                                <Label>Vorname</Label>
                            </TextField>
                            <TextField
                                value={lastName}
                                onChange={(value: string) =>
                                    form.setValue("lastName", value)
                                }
                                isRequired
                            >
                                <Label>Nachname</Label>
                            </TextField>
                        </ColumnLayout>
                        <RootError />
                        <ActionGroup>
                            <Action closeOverlay="Modal">
                                <Button color="secondary" variant="soft">
                                    Abbrechen
                                </Button>
                            </Action>
                            <Button
                                type="submit"
                                color="accent"
                                isDisabled={
                                    !firstName.trim() || !lastName.trim()
                                }
                            >
                                Anlegen
                            </Button>
                        </ActionGroup>
                    </Section>
                </Form>
            </Content>
        </Modal>
    );
};
