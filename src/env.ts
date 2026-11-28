import { bool, cleanEnv, num, str } from "envalid";

export const getEnvironmentVariables = () =>
    cleanEnv(process.env, {
        PORT: num({ default: 3000 }),
        POSTGRES_USER: str(),
        POSTGRES_PASSWORD: str(),
        POSTGRES_DB: str(),
        POSTGRES_HOST: str(),
        POSTGRES_PORT: num(),
        POSTGRES_USE_SSL: bool({ default: false }),
        EXTENSION_ID: str(),
        EXTENSION_SECRET: str(),
        ZROK_RESERVED_TOKEN: str({ default: undefined }),
        ENCRYPTION_MASTER_PASSWORD: str(),
        ENCRYPTION_SALT: str(),
        RUN_MIGRATIONS_ON_STARTUP: bool({ default: true }),
        GLASSPANE_IMAGE: str(),
        GLASSPANE_CONTAINER_PORT: str({ default: "3000" }),
        GLASSPANE_JWT_PRIVATE_KEY: str(),
        GLASSPANE_JWT_PUBLIC_KEY: str(),
    });
