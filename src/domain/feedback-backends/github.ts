const GITHUB_API_BASE = "https://api.github.com";
const USER_AGENT = "glasspane-extension";

export interface GithubUser {
    login: string;
    id: number;
    avatarUrl: string;
}

export interface GithubRepo {
    id: string;
    fullName: string;
    name: string;
    owner: string;
    private: boolean;
    defaultBranch: string;
    updatedAt: string;
    htmlUrl: string;
}

export interface GithubTokenValidation {
    user: GithubUser;
    tokenExpiresAt: Date | null;
    classicScopes: string[] | null;
}

export class GithubTokenInvalidError extends Error {
    public constructor(message = "GitHub token is invalid or revoked") {
        super(message);
        this.name = "GithubTokenInvalidError";
    }
}

export class GithubRateLimitError extends Error {
    public constructor(message = "GitHub API rate limit exceeded") {
        super(message);
        this.name = "GithubRateLimitError";
    }
}

export class GithubApiError extends Error {
    public readonly status: number;
    public constructor(status: number, message: string) {
        super(message);
        this.name = "GithubApiError";
        this.status = status;
    }
}

async function githubFetch(pat: string, path: string): Promise<Response> {
    const res = await fetch(`${GITHUB_API_BASE}${path}`, {
        headers: {
            Authorization: `Bearer ${pat}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": USER_AGENT,
        },
    });
    if (res.status === 401) {
        throw new GithubTokenInvalidError();
    }
    if (
        (res.status === 403 || res.status === 429) &&
        res.headers.get("x-ratelimit-remaining") === "0"
    ) {
        throw new GithubRateLimitError();
    }
    return res;
}

export async function validateGithubPat(
    pat: string,
): Promise<GithubTokenValidation> {
    const res = await githubFetch(pat, "/user");
    if (res.status === 401 || res.status === 403) {
        throw new GithubTokenInvalidError();
    }
    if (!res.ok) {
        throw new GithubApiError(
            res.status,
            `GitHub /user returned ${res.status}`,
        );
    }
    const user = (await res.json()) as {
        login: string;
        id: number;
        avatar_url: string;
    };

    const expiresHeader = res.headers.get(
        "github-authentication-token-expiration",
    );
    const tokenExpiresAt = expiresHeader
        ? parseExpiryHeader(expiresHeader)
        : null;

    const scopesHeader = res.headers.get("x-oauth-scopes");
    const classicScopes = scopesHeader
        ? scopesHeader
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
        : null;

    return {
        user: {
            login: user.login,
            id: user.id,
            avatarUrl: user.avatar_url,
        },
        tokenExpiresAt,
        classicScopes,
    };
}

function parseExpiryHeader(header: string): Date | null {
    const trimmed = header.trim().replace(" UTC", "Z").replace(" ", "T");
    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date;
}

export async function listGithubRepos(pat: string): Promise<GithubRepo[]> {
    const repos: GithubRepo[] = [];
    for (let page = 1; page <= 5; page++) {
        const res = await githubFetch(
            pat,
            `/user/repos?per_page=100&page=${page}&sort=updated&affiliation=owner,collaborator,organization_member`,
        );
        if (!res.ok) {
            throw new GithubApiError(
                res.status,
                `GitHub /user/repos returned ${res.status}`,
            );
        }
        const data = (await res.json()) as Array<{
            id: number;
            full_name: string;
            name: string;
            owner: { login: string };
            private: boolean;
            default_branch: string;
            updated_at: string;
            html_url: string;
        }>;
        for (const r of data) {
            repos.push({
                id: String(r.id),
                fullName: r.full_name,
                name: r.name,
                owner: r.owner.login,
                private: r.private,
                defaultBranch: r.default_branch,
                updatedAt: r.updated_at,
                htmlUrl: r.html_url,
            });
        }
        if (data.length < 100) break;
    }
    return repos;
}
