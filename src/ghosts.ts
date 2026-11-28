import { makeGhost } from "@mittwald/react-ghostmaker";
import { deleteFeedbackBackendServerFunction } from "@/serverFunctions/feedback-backends/delete-feedback-backend";
import { getFeedbackBackendServerFunction } from "@/serverFunctions/feedback-backends/get-feedback-backend";
import { listGithubReposServerFunction } from "@/serverFunctions/feedback-backends/list-github-repos";
import { listGithubReposForInstanceServerFunction } from "@/serverFunctions/feedback-backends/list-github-repos-for-instance";
import { saveGithubFeedbackBackendServerFunction } from "@/serverFunctions/feedback-backends/save-github-feedback-backend";
import { validateGithubTokenServerFunction } from "@/serverFunctions/feedback-backends/validate-github-token";
import { createGlasspaneInstanceServerFunction } from "@/serverFunctions/glasspane-instances/create-glasspane-instance";
import { deleteGlasspaneInstanceServerFunction } from "@/serverFunctions/glasspane-instances/delete-glasspane-instance";
import { deployGlasspaneInstanceServerFunction } from "@/serverFunctions/glasspane-instances/deploy-glasspane-instance";
import { getGlasspaneInstanceServerFunction } from "@/serverFunctions/glasspane-instances/get-glasspane-instance";
import { getGlasspaneInstancesServerFunction } from "@/serverFunctions/glasspane-instances/get-glasspane-instances";
import { updateGlasspaneInstanceServerFunction } from "@/serverFunctions/glasspane-instances/update-glasspane-instance";
import { createGlasspaneUserServerFunction } from "@/serverFunctions/glasspane-users/create-glasspane-user";
import { deleteGlasspaneUserServerFunction } from "@/serverFunctions/glasspane-users/delete-glasspane-user";
import { generateMagicLinkServerFunction } from "@/serverFunctions/glasspane-users/generate-magic-link";
import { listGlasspaneUsersServerFunction } from "@/serverFunctions/glasspane-users/list-glasspane-users";
import { createIngressServerFunction } from "@/serverFunctions/ingresses/create-ingress";
import { listIngressesServerFunction } from "@/serverFunctions/ingresses/list-ingresses";
import { listProjectsServerFunction } from "@/serverFunctions/projects/list-projects";

const glasspaneInstancesClient = {
    getInstance: getGlasspaneInstanceServerFunction,
    getInstances: getGlasspaneInstancesServerFunction,
    createInstance: createGlasspaneInstanceServerFunction,
    updateInstance: updateGlasspaneInstanceServerFunction,
    deleteInstance: deleteGlasspaneInstanceServerFunction,
    deployInstance: deployGlasspaneInstanceServerFunction,
};

const projectsClient = {
    listProjects: listProjectsServerFunction,
};

export const GlasspaneInstancesClientGhost = makeGhost(
    glasspaneInstancesClient,
);
const ingressesClient = {
    listIngresses: listIngressesServerFunction,
    createIngress: createIngressServerFunction,
};

const feedbackBackendsClient = {
    getBackend: getFeedbackBackendServerFunction,
    validateGithubToken: validateGithubTokenServerFunction,
    listGithubRepos: listGithubReposServerFunction,
    listGithubReposForInstance: listGithubReposForInstanceServerFunction,
    saveGithubBackend: saveGithubFeedbackBackendServerFunction,
    deleteBackend: deleteFeedbackBackendServerFunction,
};

const glasspaneUsersClient = {
    listUsers: listGlasspaneUsersServerFunction,
    createUser: createGlasspaneUserServerFunction,
    deleteUser: deleteGlasspaneUserServerFunction,
    generateMagicLink: generateMagicLinkServerFunction,
};

export const ProjectsClientGhost = makeGhost(projectsClient);
export const IngressesClientGhost = makeGhost(ingressesClient);
export const FeedbackBackendsClientGhost = makeGhost(feedbackBackendsClient);
export const GlasspaneUsersClientGhost = makeGhost(glasspaneUsersClient);
