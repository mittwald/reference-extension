import { eq } from "drizzle-orm";
import * as uuid from "uuid";
import { getDatabase } from "@/db";
import { feedbackBackends, githubFeedbackBackendConfigs } from "@/db/schema";

export interface GithubFeedbackBackend {
    type: "github";
    id: string;
    glasspaneInstanceId: string;
    pat: string;
    repoFullName: string;
    repoId: string;
    tokenExpiresAt: Date | null;
}

export type FeedbackBackend = GithubFeedbackBackend;

export interface UpsertGithubFeedbackBackendInput {
    glasspaneInstanceId: string;
    pat: string;
    repoFullName: string;
    repoId: string;
    tokenExpiresAt: Date | null;
}

export class DrizzleFeedbackBackendStorage {
    public async getByInstanceId(
        glasspaneInstanceId: string,
    ): Promise<FeedbackBackend | undefined> {
        const db = getDatabase();
        const [row] = await db
            .select()
            .from(feedbackBackends)
            .where(
                eq(feedbackBackends.glasspaneInstanceId, glasspaneInstanceId),
            );
        if (!row) return undefined;

        if (row.type === "github") {
            const [cfg] = await db
                .select()
                .from(githubFeedbackBackendConfigs)
                .where(
                    eq(githubFeedbackBackendConfigs.feedbackBackendId, row.id),
                );
            if (!cfg) return undefined;
            return {
                type: "github",
                id: row.id,
                glasspaneInstanceId: row.glasspaneInstanceId,
                pat: cfg.pat,
                repoFullName: cfg.repoFullName,
                repoId: cfg.repoId,
                tokenExpiresAt: cfg.tokenExpiresAt,
            };
        }
        return undefined;
    }

    public async upsertGithub(
        input: UpsertGithubFeedbackBackendInput,
    ): Promise<GithubFeedbackBackend> {
        const db = getDatabase();
        return db.transaction(async (tx) => {
            const [existing] = await tx
                .select()
                .from(feedbackBackends)
                .where(
                    eq(
                        feedbackBackends.glasspaneInstanceId,
                        input.glasspaneInstanceId,
                    ),
                );

            let backendId: string;
            if (existing) {
                backendId = existing.id;
                await tx
                    .update(feedbackBackends)
                    .set({ type: "github", updatedAt: new Date() })
                    .where(eq(feedbackBackends.id, backendId));
                await tx
                    .insert(githubFeedbackBackendConfigs)
                    .values({
                        feedbackBackendId: backendId,
                        pat: input.pat,
                        repoFullName: input.repoFullName,
                        repoId: input.repoId,
                        tokenExpiresAt: input.tokenExpiresAt,
                    })
                    .onConflictDoUpdate({
                        target: githubFeedbackBackendConfigs.feedbackBackendId,
                        set: {
                            pat: input.pat,
                            repoFullName: input.repoFullName,
                            repoId: input.repoId,
                            tokenExpiresAt: input.tokenExpiresAt,
                        },
                    });
            } else {
                backendId = uuid.v4();
                await tx.insert(feedbackBackends).values({
                    id: backendId,
                    glasspaneInstanceId: input.glasspaneInstanceId,
                    type: "github",
                });
                await tx.insert(githubFeedbackBackendConfigs).values({
                    feedbackBackendId: backendId,
                    pat: input.pat,
                    repoFullName: input.repoFullName,
                    repoId: input.repoId,
                    tokenExpiresAt: input.tokenExpiresAt,
                });
            }

            return {
                type: "github",
                id: backendId,
                glasspaneInstanceId: input.glasspaneInstanceId,
                pat: input.pat,
                repoFullName: input.repoFullName,
                repoId: input.repoId,
                tokenExpiresAt: input.tokenExpiresAt,
            };
        });
    }

    public async deleteByInstanceId(
        glasspaneInstanceId: string,
    ): Promise<void> {
        await getDatabase()
            .delete(feedbackBackends)
            .where(
                eq(feedbackBackends.glasspaneInstanceId, glasspaneInstanceId),
            );
    }
}
