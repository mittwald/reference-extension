import {
    Label,
    Option,
    Select,
    SkeletonText,
} from "@mittwald/flow-remote-react-components";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { ErrorFallback } from "@/components/ErrorFallback.tsx";
import { IngressesClientGhost } from "@/ghosts.ts";

interface IngressSelectInnerProps {
    projectId: string;
}

const IngressSelectInner = ({ projectId }: IngressSelectInnerProps) => {
    const ingresses = IngressesClientGhost.listIngresses({
        data: { projectId },
    }).use();

    return (
        <Select>
            <Label>Ingress</Label>
            {ingresses.map((ingress) => (
                <Option key={ingress.id} value={ingress.id}>
                    {ingress.hostname}
                </Option>
            ))}
        </Select>
    );
};

interface IngressSelectProps {
    projectId: string | undefined;
}

export const IngressSelect = ({ projectId }: IngressSelectProps) => {
    if (!projectId) {
        return (
            <Select isDisabled>
                <Label>Ingress</Label>
                <Option>Bitte zuerst ein Projekt auswählen</Option>
            </Select>
        );
    }

    return (
        <ErrorBoundary FallbackComponent={ErrorFallback}>
            <Suspense fallback={<SkeletonText />}>
                <IngressSelectInner projectId={projectId} />
            </Suspense>
        </ErrorBoundary>
    );
};
