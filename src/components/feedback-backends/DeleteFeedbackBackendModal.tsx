import {
    Action,
    ActionGroup,
    Button,
    Content,
    Heading,
    Modal,
    Text,
} from "@mittwald/flow-remote-react-components";
import { FeedbackBackendsClientGhost } from "@/ghosts.ts";

interface DeleteFeedbackBackendModalProps {
    instanceId: string;
    controller: { close: () => void };
}

export const DeleteFeedbackBackendModal = ({
    instanceId,
    controller,
}: DeleteFeedbackBackendModalProps) => {
    const { invalidate } = FeedbackBackendsClientGhost.getBackend({
        data: { instanceId },
    }).useGhost();

    const handleDelete = async () => {
        await FeedbackBackendsClientGhost.deleteBackend({
            data: { instanceId },
        });
        void invalidate();
        controller.close();
    };

    return (
        <Modal controller={controller}>
            <Heading>Feedback Backend entfernen</Heading>
            <Content>
                <Text>
                    Möchtest du das konfigurierte Feedback Backend wirklich
                    entfernen? Die Glasspane-Instanz kann danach kein Feedback
                    mehr als Issues anlegen, bis ein neues Backend konfiguriert
                    ist.
                </Text>
            </Content>
            <ActionGroup>
                <Action action={controller.close}>
                    <Button color="secondary" variant="soft">
                        Abbrechen
                    </Button>
                </Action>
                <Action action={handleDelete}>
                    <Button color="danger">Entfernen</Button>
                </Action>
            </ActionGroup>
        </Modal>
    );
};
