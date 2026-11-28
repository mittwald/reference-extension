import { Skeleton, Text } from "@mittwald/flow-remote-react-components";

export const GlasspaneInstancesListLoading = () => {
    return (
        <>
            <Text>
                <Skeleton width="300px" />
            </Text>
            <Text>
                <Skeleton width="250px" />
            </Text>
        </>
    );
};
