import {
    Action,
    ActionGroup,
    Button,
    Content,
    Heading,
    Modal,
    Text,
} from "@mittwald/flow-remote-react-components";
import { GlasspaneInstancesClientGhost } from "@/ghosts.ts";

interface DeleteGlasspaneInstanceModalProps {
    instanceId: string;
    controller: { close: () => void };
    onDeleted: () => void;
}

export const DeleteGlasspaneInstanceModal = ({
    instanceId,
    controller,
    onDeleted,
}: DeleteGlasspaneInstanceModalProps) => {
    const { invalidate } =
        GlasspaneInstancesClientGhost.getInstances().useGhost();

    const handleDelete = async () => {
        await GlasspaneInstancesClientGhost.deleteInstance({
            data: { id: instanceId },
        });
        void invalidate();
        controller.close();
        onDeleted();
    };

    return (
        <Modal controller={controller}>
            <Heading>Instanz löschen</Heading>
            <Content>
                <Text>
                    Bist du sicher, dass du diese Glasspane-Instanz löschen
                    möchtest? Dieser Vorgang kann nicht rückgängig gemacht
                    werden.
                </Text>
            </Content>
            <ActionGroup>
                <Action action={controller.close}>
                    <Button color="secondary" variant="soft">
                        Abbrechen
                    </Button>
                </Action>
                <Action action={handleDelete}>
                    <Button color="danger">Löschen</Button>
                </Action>
            </ActionGroup>
        </Modal>
    );
};
