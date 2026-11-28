import {
    LayoutCard,
    Link,
    MenuItem,
    Tab,
    Tabs,
    TabTitle,
    useOverlayController,
} from "@mittwald/flow-remote-react-components";
import {
    Actions,
    Breadcrumb,
    Title,
} from "@mittwald/mstudio-ext-react-components";
import { useNavigate } from "@tanstack/react-router";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorFallback } from "@/components/ErrorFallback.tsx";
import { FeedbackBackendLoading } from "@/components/feedback-backends/FeedbackBackendLoading.tsx";
import { FeedbackBackendSection } from "@/components/feedback-backends/FeedbackBackendSection.tsx";
import { DeleteGlasspaneInstanceModal } from "@/components/glasspane-instances/DeleteGlasspaneInstanceModal.tsx";
import { GlasspaneInstanceDeploymentSection } from "@/components/glasspane-instances/GlasspaneInstanceDeploymentSection.tsx";
import { GlasspaneInstanceGlasspaneUrlSection } from "@/components/glasspane-instances/GlasspaneInstanceGlasspaneUrlSection.tsx";
import { GlasspaneInstanceProjectSection } from "@/components/glasspane-instances/GlasspaneInstanceProjectSection.tsx";
import { GlasspaneInstanceTargetUrlSection } from "@/components/glasspane-instances/GlasspaneInstanceTargetUrlSection.tsx";
import { GlasspaneUsersLoading } from "@/components/glasspane-users/GlasspaneUsersLoading.tsx";
import { GlasspaneUsersSection } from "@/components/glasspane-users/GlasspaneUsersSection.tsx";
import {
    GlasspaneInstancesClientGhost,
    ProjectsClientGhost,
} from "@/ghosts.ts";

interface GlasspaneInstanceDetailsViewProps {
    instanceId: string;
}

export const GlasspaneInstanceDetailsView = ({
    instanceId,
}: GlasspaneInstanceDetailsViewProps) => {
    const instance = GlasspaneInstancesClientGhost.getInstance({
        data: { id: instanceId },
    }).use();

    const projects = ProjectsClientGhost.listProjects().use();
    const project = projects.find((p) => p.id === instance.projectId);

    const deleteModalController = useOverlayController("Modal");
    const navigate = useNavigate();

    const handleDeleted = () => {
        void navigate({ to: "/" });
    };

    return (
        <>
            <Title>{project?.description ?? instance.projectId}</Title>
            <Breadcrumb>
                <Link href="/">Glasspane Instanzen</Link>
                <Link>{project?.description ?? instance.projectId}</Link>
            </Breadcrumb>

            <DeleteGlasspaneInstanceModal
                instanceId={instance.id}
                controller={deleteModalController}
                onDeleted={handleDeleted}
            />

            <Actions>
                <MenuItem onAction={deleteModalController.open}>
                    Instanz löschen
                </MenuItem>
            </Actions>

            <LayoutCard>
                <ErrorBoundary FallbackComponent={ErrorFallback}>
                    <Tabs>
                        <Tab id="deployment">
                            <TabTitle>Deployment</TabTitle>
                            <GlasspaneInstanceProjectSection
                                project={project}
                            />
                            <GlasspaneInstanceGlasspaneUrlSection
                                instance={instance}
                            />
                            <GlasspaneInstanceTargetUrlSection
                                instance={instance}
                            />
                            <Suspense fallback={<FeedbackBackendLoading />}>
                                <FeedbackBackendSection
                                    instanceId={instance.id}
                                />
                            </Suspense>
                            <Suspense fallback={<FeedbackBackendLoading />}>
                                <GlasspaneInstanceDeploymentSection
                                    instance={instance}
                                />
                            </Suspense>
                        </Tab>
                        <Tab id="users">
                            <TabTitle>Nutzer</TabTitle>
                            <Suspense fallback={<GlasspaneUsersLoading />}>
                                <GlasspaneUsersSection instance={instance} />
                            </Suspense>
                        </Tab>
                    </Tabs>
                </ErrorBoundary>
            </LayoutCard>
        </>
    );
};
