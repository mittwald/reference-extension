import {
    Content,
    Heading,
    Modal,
    ModalTrigger,
    Text,
} from "@mittwald/flow-remote-react-components";
import type { ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorFallback } from "@/components/ErrorFallback.tsx";
import { CreateGlasspaneInstanceForm } from "@/components/glasspane-instances/CreateGlasspaneInstanceForm.tsx";

interface CreateGlasspaneInstanceModalProps {
    children: ReactNode;
}

export const CreateGlasspaneInstanceModal = ({
    children,
}: CreateGlasspaneInstanceModalProps) => {
    return (
        <ModalTrigger>
            {children}
            <Modal>
                <Heading>Neue Glasspane-Instanz</Heading>
                <Content>
                    <Text>
                        Wähle ein Projekt aus, für das du Glasspane aktivieren
                        möchtest.
                    </Text>
                    <ErrorBoundary FallbackComponent={ErrorFallback}>
                        <CreateGlasspaneInstanceForm />
                    </ErrorBoundary>
                </Content>
            </Modal>
        </ModalTrigger>
    );
};
