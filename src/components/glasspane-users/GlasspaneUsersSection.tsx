import {
    ActionGroup,
    Alert,
    Avatar,
    Button,
    ContextMenu,
    Header,
    Heading,
    IconDelete,
    IconLink,
    IconUser,
    Initials,
    MenuItem,
    Section,
    Text,
    typedList,
    useOverlayController,
} from "@mittwald/flow-remote-react-components";
import { type Key, useState } from "react";
import { CreateGlasspaneUserModal } from "@/components/glasspane-users/CreateGlasspaneUserModal.tsx";
import { DeleteGlasspaneUserModal } from "@/components/glasspane-users/DeleteGlasspaneUserModal.tsx";
import { MagicLinkModal } from "@/components/glasspane-users/MagicLinkModal.tsx";
import type { GlasspaneInstance, GlasspaneUser } from "@/db/schema";
import { GlasspaneUsersClientGhost } from "@/ghosts.ts";

const UsersList = typedList<GlasspaneUser>();

interface GlasspaneUsersSectionProps {
    instance: GlasspaneInstance;
}

function userInitials(user: GlasspaneUser): string {
    const first = user.firstName.trim().charAt(0);
    const last = user.lastName.trim().charAt(0);
    return `${first}${last}`.toUpperCase();
}

function userTextValue(user: GlasspaneUser): string {
    return `${user.firstName} ${user.lastName}`;
}

export const GlasspaneUsersSection = ({
    instance,
}: GlasspaneUsersSectionProps) => {
    const users = GlasspaneUsersClientGhost.listUsers({
        data: { instanceId: instance.id },
    }).use();

    const createController = useOverlayController("Modal");
    const deleteController = useOverlayController("Modal");
    const magicLinkController = useOverlayController("Modal");

    const [userToDelete, setUserToDelete] = useState<GlasspaneUser | null>(
        null,
    );
    const [userForMagicLink, setUserForMagicLink] =
        useState<GlasspaneUser | null>(null);

    const canIssueMagicLinks = instance.deployedAt !== null;

    const handleDeleteClick = (user: GlasspaneUser) => {
        setUserToDelete(user);
        deleteController.open();
    };

    const handleMagicLinkClick = (user: GlasspaneUser) => {
        setUserForMagicLink(user);
        magicLinkController.open();
    };

    const handleItemAction = (user: GlasspaneUser, key: Key) => {
        if (key === "magic-link") {
            handleMagicLinkClick(user);
        } else if (key === "delete") {
            handleDeleteClick(user);
        }
    };

    return (
        <Section>
            <Header>
                <Heading>Nutzer</Heading>
            </Header>

            <Text>
                Lege Nutzer für diese Glasspane-Instanz an und erzeuge für sie
                Magic Links, mit denen sie sich direkt authentifizieren können.
            </Text>

            {!canIssueMagicLinks && (
                <Alert status="warning">
                    <Text>
                        Magic Links können erst erzeugt werden, nachdem die
                        Glasspane-Instanz deployed wurde.
                    </Text>
                </Alert>
            )}

            <UsersList.List
                aria-label="Nutzer"
                getItemId={(user) => user.id}
                defaultViewMode="list"
                batchSize={10}
            >
                <UsersList.StaticData data={users} />
                <ActionGroup>
                    <Button color="accent" onPress={createController.open}>
                        Nutzer anlegen
                    </Button>
                </ActionGroup>
                <UsersList.Search />
                <UsersList.Item textValue={userTextValue}>
                    {(user) => (
                        <UsersList.ItemView>
                            <Avatar color="blue">
                                {userInitials(user).length > 0 ? (
                                    <Initials>{userInitials(user)}</Initials>
                                ) : (
                                    <IconUser />
                                )}
                            </Avatar>
                            <Heading>
                                {user.firstName} {user.lastName}
                            </Heading>
                            <Text>
                                Angelegt am{" "}
                                {new Date(user.createdAt).toLocaleDateString(
                                    "de-DE",
                                )}
                            </Text>
                            <ContextMenu
                                onAction={(key) => handleItemAction(user, key)}
                                disabledKeys={
                                    canIssueMagicLinks
                                        ? undefined
                                        : ["magic-link"]
                                }
                            >
                                <MenuItem id="magic-link">
                                    <IconLink />
                                    Magic Link erzeugen
                                </MenuItem>
                                <MenuItem id="delete">
                                    <IconDelete />
                                    Löschen
                                </MenuItem>
                            </ContextMenu>
                        </UsersList.ItemView>
                    )}
                </UsersList.Item>
            </UsersList.List>

            <CreateGlasspaneUserModal
                instanceId={instance.id}
                controller={createController}
            />
            {userToDelete && (
                <DeleteGlasspaneUserModal
                    user={userToDelete}
                    controller={deleteController}
                />
            )}
            <MagicLinkModal
                user={userForMagicLink}
                controller={magicLinkController}
            />
        </Section>
    );
};
