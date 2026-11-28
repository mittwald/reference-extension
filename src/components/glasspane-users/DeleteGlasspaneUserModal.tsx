import {
    Action,
    ActionGroup,
    Button,
    Content,
    Heading,
    Modal,
    Text,
} from "@mittwald/flow-remote-react-components";
import type { GlasspaneUser } from "@/db/schema";
import { GlasspaneUsersClientGhost } from "@/ghosts.ts";

interface DeleteGlasspaneUserModalProps {
    user: GlasspaneUser;
    controller: { close: () => void };
}

export const DeleteGlasspaneUserModal = ({
    user,
    controller,
}: DeleteGlasspaneUserModalProps) => {
    const { invalidate } = GlasspaneUsersClientGhost.listUsers({
        data: { instanceId: user.glasspaneInstanceId },
    }).useGhost();

    const handleDelete = async () => {
        await GlasspaneUsersClientGhost.deleteUser({
            data: { userId: user.id },
        });
        void invalidate();
        controller.close();
    };

    return (
        <Modal controller={controller}>
            <Heading>Nutzer löschen</Heading>
            <Content>
                <Text>
                    Möchtest du{" "}
                    <strong>
                        {user.firstName} {user.lastName}
                    </strong>{" "}
                    wirklich löschen? Bereits verschickte Magic Links bleiben
                    bis zum Ablauf gültig.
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
