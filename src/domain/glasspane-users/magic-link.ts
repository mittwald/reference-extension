import { importPKCS8, SignJWT } from "jose";
import type { GlasspaneUser } from "@/db/schema";

const ISSUER = "glasspane-extension";
const JWT_ALG = "RS256";

export interface MagicLinkInput {
    /** PEM-encoded RSA private key in PKCS#8 format. */
    privateKeyPem: string;
    user: GlasspaneUser;
    instanceId: string;
    glasspaneUrl: string;
    /** Duration the link stays valid, in seconds (counted from now). */
    expiresInSeconds: number;
}

export interface MagicLink {
    url: string;
    token: string;
    expiresAt: Date;
}

/**
 * Signs a magic-link JWT and returns the absolute URL that the recipient can
 * follow to authenticate against the deployed Glasspane container.
 *
 * The JWT is bound to a single Glasspane instance via the `aud` claim, so the
 * same shared secret can be used across all instances without cross-instance
 * replay.
 */
export async function createMagicLink(
    input: MagicLinkInput,
): Promise<MagicLink> {
    if (
        !Number.isFinite(input.expiresInSeconds) ||
        input.expiresInSeconds <= 0
    ) {
        throw new Error("expiresInSeconds muss eine positive Zahl sein.");
    }
    const privateKey = await importPKCS8(input.privateKeyPem, JWT_ALG);
    const fullName = `${input.user.firstName} ${input.user.lastName}`.trim();

    const nowSeconds = Math.floor(Date.now() / 1000);
    const expSeconds = nowSeconds + Math.floor(input.expiresInSeconds);

    const jwt = await new SignJWT({
        name: fullName,
        firstName: input.user.firstName,
        lastName: input.user.lastName,
    })
        .setProtectedHeader({ alg: JWT_ALG })
        .setSubject(input.user.id)
        .setIssuer(ISSUER)
        .setAudience(input.instanceId)
        .setIssuedAt(nowSeconds)
        .setExpirationTime(expSeconds)
        .sign(privateKey);

    const base = `https://${input.glasspaneUrl}`;
    const url = `${base}/auth/magic?token=${encodeURIComponent(jwt)}`;
    const expiresAt = new Date(expSeconds * 1000);

    return { url, token: jwt, expiresAt };
}
