import {
    Header,
    Heading,
    LayoutCard,
    MenuItem,
    Section,
    Text,
} from "@mittwald/flow-remote-react-components";
import { Actions } from "@mittwald/mstudio-ext-react-components";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorFallback } from "@/components/ErrorFallback.tsx";
import { CreateGlasspaneInstanceModal } from "@/components/glasspane-instances/CreateGlasspaneInstanceModal.tsx";
import { GlasspaneInstancesListLoading } from "@/components/glasspane-instances/GlasspaneInstancesListLoading.tsx";
import { GlasspaneInstancesView } from "@/components/glasspane-instances/GlasspaneInstancesView.tsx";

export const GlasspaneInstancesCard = () => {
    return (
        <>
            <Actions>
                <CreateGlasspaneInstanceModal>
                    <MenuItem>Instanz erstellen</MenuItem>
                </CreateGlasspaneInstanceModal>
            </Actions>
            <LayoutCard>
                <Section>
                    <Header>
                        <Heading>Glasspane Instanzen</Heading>
                    </Header>
                    <Text>
                        Verwalte Glasspane-Instanzen für Projekte in deiner
                        Organisation. Jede Instanz stellt einen Feedback-Proxy
                        für eine Ziel-URL bereit.
                    </Text>
                    <Section>
                        <ErrorBoundary FallbackComponent={ErrorFallback}>
                            <Suspense
                                fallback={<GlasspaneInstancesListLoading />}
                            >
                                <GlasspaneInstancesView />
                            </Suspense>
                        </ErrorBoundary>
                    </Section>
                </Section>
            </LayoutCard>
        </>
    );
};
