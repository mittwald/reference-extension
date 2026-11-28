import { Section } from "@mittwald/flow-remote-react-components";
import { Title } from "@mittwald/mstudio-ext-react-components";
import { createFileRoute } from "@tanstack/react-router";
import { GlasspaneInstancesCard } from "@/components/glasspane-instances/GlasspaneInstancesCard.tsx";

export const Route = createFileRoute("/")({
    component: App,
    ssr: false,
});

function App() {
    return (
        <>
            <Title>Glasspane</Title>
            <Section>
                <GlasspaneInstancesCard />
            </Section>
        </>
    );
}
