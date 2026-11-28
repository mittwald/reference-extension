import { asc, eq } from "drizzle-orm";
import * as uuid from "uuid";
import { getDatabase } from "@/db";
import {
    type GlasspaneUser,
    glasspaneUsers,
    type NewGlasspaneUser,
} from "@/db/schema";

type CreateGlasspaneUser = Omit<
    NewGlasspaneUser,
    "id" | "createdAt" | "updatedAt"
>;

export class DrizzleGlasspaneUserStorage {
    public async listByInstance(
        glasspaneInstanceId: string,
    ): Promise<GlasspaneUser[]> {
        return getDatabase()
            .select()
            .from(glasspaneUsers)
            .where(eq(glasspaneUsers.glasspaneInstanceId, glasspaneInstanceId))
            .orderBy(asc(glasspaneUsers.createdAt));
    }

    public async getById(id: string): Promise<GlasspaneUser | undefined> {
        const [user] = await getDatabase()
            .select()
            .from(glasspaneUsers)
            .where(eq(glasspaneUsers.id, id));
        return user;
    }

    public async create(data: CreateGlasspaneUser): Promise<GlasspaneUser> {
        const [user] = await getDatabase()
            .insert(glasspaneUsers)
            .values({
                ...data,
                id: uuid.v4(),
            })
            .returning();
        return user;
    }

    public async delete(id: string): Promise<void> {
        await getDatabase()
            .delete(glasspaneUsers)
            .where(eq(glasspaneUsers.id, id));
    }
}
