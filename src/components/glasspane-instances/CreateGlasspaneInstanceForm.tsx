import {
    Action,
    ActionGroup,
    Button,
    Label,
    Option,
    Section,
    Select,
    useOverlayController,
} from "@mittwald/flow-remote-react-components";
import { Form } from "@mittwald/flow-remote-react-components/react-hook-form";
import type { Key } from "react";
import { useForm } from "react-hook-form";
import {
    GlasspaneInstancesClientGhost,
    ProjectsClientGhost,
} from "@/ghosts.ts";
import { useFormErrorHandling } from "@/hooks/useFormErrorHandling.tsx";

interface FormValues {
    projectId: string;
}

export const CreateGlasspaneInstanceForm = () => {
    const { invalidate } =
        GlasspaneInstancesClientGhost.getInstances().useGhost();

    const projects = ProjectsClientGhost.listProjects().use();

    const modalController = useOverlayController("Modal");

    const form = useForm<FormValues>({
        defaultValues: {
            projectId: "",
        },
    });

    const selectedProjectId = form.watch("projectId");

    const [RootError, handleSubmit] = useFormErrorHandling(
        form,
        async (values: FormValues) => {
            await GlasspaneInstancesClientGhost.createInstance({
                data: values,
            });
            void invalidate();
            modalController.close();
        },
    );

    const handleProjectChange = (key: Key | null) => {
        form.setValue("projectId", key?.toString() ?? "");
    };

    return (
        <Form form={form} onSubmit={handleSubmit}>
            <Section>
                <Select
                    selectedKey={selectedProjectId || null}
                    onSelectionChange={handleProjectChange}
                >
                    <Label>Projekt</Label>
                    {projects.map((project) => (
                        <Option key={project.id} value={project.id}>
                            {project.description}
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
                    <Button type="submit" color="primary">
                        Erstellen
                    </Button>
                </ActionGroup>
            </Section>
        </Form>
    );
};
