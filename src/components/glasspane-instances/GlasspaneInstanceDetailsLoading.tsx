import {
    Heading,
    Section,
    Skeleton,
    SkeletonText,
} from "@mittwald/flow-remote-react-components";

export const GlasspaneInstanceDetailsLoading = () => {
    return (
        <>
            <Section>
                <Heading>Projekt</Heading>
                <SkeletonText />
            </Section>
            <Section>
                <Heading>Target URL</Heading>
                <SkeletonText />
                <Skeleton />
            </Section>
        </>
    );
};
