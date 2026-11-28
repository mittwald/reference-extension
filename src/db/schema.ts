import {
    buildEncryptedTextColumn,
    buildEncryptionKey,
} from "@weissaufschwarz/mitthooks-drizzle/encryption";
import { buildExtensionInstanceTable } from "@weissaufschwarz/mitthooks-drizzle/schema";
import { text, timestamp, varchar } from "drizzle-orm/pg-core";
import { pgTable } from "drizzle-orm/pg-core/table";
import { getEnvironmentVariables } from "../env";

const env = getEnvironmentVariables();

export { context } from "@weissaufschwarz/mitthooks-drizzle/schema";

const encryptedText = buildEncryptedTextColumn(
    buildEncryptionKey(env.ENCRYPTION_MASTER_PASSWORD, env.ENCRYPTION_SALT),
);

export const extensionInstances = buildExtensionInstanceTable(encryptedText);

export const glasspaneInstances = pgTable("glasspane_instance", {
    id: varchar({ length: 36 }).primaryKey(),
    extensionInstanceId: varchar({ length: 36 })
        .notNull()
        .references(() => extensionInstances.id, { onDelete: "cascade" }),
    projectId: varchar({ length: 36 }).notNull(),
    targetUrl: text(),
    glasspaneUrl: text(),
    deployedAt: timestamp(),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp().defaultNow().notNull(),
});

export type GlasspaneInstance = typeof glasspaneInstances.$inferSelect;
export type NewGlasspaneInstance = typeof glasspaneInstances.$inferInsert;

export const glasspaneUsers = pgTable("glasspane_user", {
    id: varchar({ length: 36 }).primaryKey(),
    glasspaneInstanceId: varchar({ length: 36 })
        .notNull()
        .references(() => glasspaneInstances.id, { onDelete: "cascade" }),
    firstName: text().notNull(),
    lastName: text().notNull(),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp().defaultNow().notNull(),
});

export type GlasspaneUser = typeof glasspaneUsers.$inferSelect;
export type NewGlasspaneUser = typeof glasspaneUsers.$inferInsert;

export const feedbackBackendTypes = ["github"] as const;
export type FeedbackBackendType = (typeof feedbackBackendTypes)[number];

export const feedbackBackends = pgTable("feedback_backend", {
    id: varchar({ length: 36 }).primaryKey(),
    glasspaneInstanceId: varchar({ length: 36 })
        .notNull()
        .unique()
        .references(() => glasspaneInstances.id, { onDelete: "cascade" }),
    type: varchar({ length: 32 }).$type<FeedbackBackendType>().notNull(),
    createdAt: timestamp().defaultNow().notNull(),
    updatedAt: timestamp().defaultNow().notNull(),
});

export type FeedbackBackendRow = typeof feedbackBackends.$inferSelect;
export type NewFeedbackBackendRow = typeof feedbackBackends.$inferInsert;

export const githubFeedbackBackendConfigs = pgTable(
    "github_feedback_backend_config",
    {
        feedbackBackendId: varchar({ length: 36 })
            .primaryKey()
            .references(() => feedbackBackends.id, { onDelete: "cascade" }),
        pat: encryptedText().notNull(),
        repoFullName: text().notNull(),
        repoId: text().notNull(),
        tokenExpiresAt: timestamp(),
    },
);

export type GithubFeedbackBackendConfigRow =
    typeof githubFeedbackBackendConfigs.$inferSelect;
export type NewGithubFeedbackBackendConfigRow =
    typeof githubFeedbackBackendConfigs.$inferInsert;
