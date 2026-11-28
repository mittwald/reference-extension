import { createServerFn } from "@tanstack/react-start";
import { z } from "zod/v4";
import { listGithubRepos } from "@/domain/feedback-backends/github";
import { authenticationMiddlewareWithAccessToken } from "@/middleware/auth.ts";

export const listGithubReposInputSchema = z.object({
    pat: z.string().min(1),
});

export const listGithubReposServerFunction = createServerFn({
    method: "POST",
})
    .middleware([authenticationMiddlewareWithAccessToken])
    .inputValidator(listGithubReposInputSchema)
    .handler(async ({ data }) => {
        return await listGithubRepos(data.pat);
    });
