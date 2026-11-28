import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import { GlasspaneInstanceDetailsLoading } from "@/components/glasspane-instances/GlasspaneInstanceDetailsLoading.tsx";
import { GlasspaneInstanceDetailsView } from "@/components/glasspane-instances/GlasspaneInstanceDetailsView.tsx";

export const Route = createFileRoute("/instances/$instanceId")({
    component: GlasspaneInstanceDetails,
    ssr: false,
});

function GlasspaneInstanceDetails() {
    const { instanceId } = Route.useParams();

    return (
        <Suspense fallback={<GlasspaneInstanceDetailsLoading />}>
            <GlasspaneInstanceDetailsView instanceId={instanceId} />
        </Suspense>
    );
}
