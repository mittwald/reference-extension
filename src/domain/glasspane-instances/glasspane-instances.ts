import { asc, eq } from "drizzle-orm";
import * as uuid from "uuid";
import { getDatabase } from "@/db";
import {
    type GlasspaneInstance,
    glasspaneInstances,
    type NewGlasspaneInstance,
} from "@/db/schema";

type CreateGlasspaneInstance = Omit<
    NewGlasspaneInstance,
    "id" | "createdAt" | "updatedAt"
>;

type UpdateGlasspaneInstance = Partial<
    Pick<
        NewGlasspaneInstance,
        "targetUrl" | "glasspaneUrl" | "projectId" | "deployedAt"
    >
>;

export class DrizzleGlasspaneInstanceStorage {
    public async create(
        data: CreateGlasspaneInstance,
    ): Promise<GlasspaneInstance> {
        const [instance] = await getDatabase()
            .insert(glasspaneInstances)
            .values({
                ...data,
                id: uuid.v4(),
            })
            .returning();
        return instance;
    }

    public async getByExtensionInstance(
        extensionInstanceId: string,
    ): Promise<GlasspaneInstance[]> {
        return getDatabase()
            .select()
            .from(glasspaneInstances)
            .where(
                eq(glasspaneInstances.extensionInstanceId, extensionInstanceId),
            )
            .orderBy(asc(glasspaneInstances.createdAt));
    }

    public async getById(id: string): Promise<GlasspaneInstance | undefined> {
        const [instance] = await getDatabase()
            .select()
            .from(glasspaneInstances)
            .where(eq(glasspaneInstances.id, id));
        return instance;
    }

    public async update(
        id: string,
        data: UpdateGlasspaneInstance,
    ): Promise<GlasspaneInstance> {
        const [instance] = await getDatabase()
            .update(glasspaneInstances)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(glasspaneInstances.id, id))
            .returning();
        return instance;
    }

    public async delete(id: string): Promise<void> {
        await getDatabase()
            .delete(glasspaneInstances)
            .where(eq(glasspaneInstances.id, id));
    }
}
