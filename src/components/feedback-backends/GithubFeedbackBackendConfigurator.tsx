import {
    Alert,
    Button,
    ComboBox,
    FieldDescription,
    Header,
    Heading,
    InlineCode,
    Label,
    Link,
    LoadingSpinner,
    Option,
    Section,
    Text,
    TextField,
} from "@mittwald/flow-remote-react-components";
import { type Key, useState } from "react";
import type { GithubRepo } from "@/domain/feedback-backends/github";
import { FeedbackBackendsClientGhost } from "@/ghosts.ts";

interface GithubFeedbackBackendConfiguratorProps {
    instanceId: string;
    onCancel?: () => void;
    onSaved: () => void;
}

type ValidationState =
    | { status: "idle" }
    | { status: "validating" }
    | {
          status: "valid";
          login: string;
          avatarUrl: string;
          tokenExpiresAt: string | null;
          classicScopes: string[] | null;
      }
    | {
          status: "invalid";
          reason: "invalid-token" | "rate-limit" | "unknown";
          detail?: string;
      };

export const GithubFeedbackBackendConfigurator = ({
    instanceId,
    onCancel,
    onSaved,
}: GithubFeedbackBackendConfiguratorProps) => {
    const [pat, setPat] = useState("");
    const [validation, setValidation] = useState<ValidationState>({
        status: "idle",
    });
    const [repos, setRepos] = useState<GithubRepo[] | null>(null);
    const [selectedRepoId, setSelectedRepoId] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const resetValidation = () => {
        setValidation({ status: "idle" });
        setRepos(null);
        setSelectedRepoId(null);
        setSaveError(null);
    };

    const handleValidate = async () => {
        if (!pat.trim()) return;
        setValidation({ status: "validating" });
        setRepos(null);
        setSelectedRepoId(null);
        setSaveError(null);

        let validationResult: Awaited<
            ReturnType<typeof FeedbackBackendsClientGhost.validateGithubToken>
        >;
        try {
            validationResult =
                await FeedbackBackendsClientGhost.validateGithubToken({
                    data: { pat },
                });
        } catch (err) {
            console.error("GitHub token validation failed:", err);
            setValidation({
                status: "invalid",
                reason: "unknown",
                detail: err instanceof Error ? err.message : String(err),
            });
            return;
        }

        if (!validationResult.valid) {
            setValidation({
                status: "invalid",
                reason: validationResult.reason,
            });
            return;
        }

        let reposResult: GithubRepo[] = [];
        try {
            reposResult = await FeedbackBackendsClientGhost.listGithubRepos({
                data: { pat },
            });
        } catch (err) {
            console.error("Failed to list GitHub repos:", err);
        }

        setValidation({
            status: "valid",
            login: validationResult.login,
            avatarUrl: validationResult.avatarUrl,
            tokenExpiresAt: validationResult.tokenExpiresAt,
            classicScopes: validationResult.classicScopes,
        });
        setRepos(reposResult);
    };

    const handleSave = async () => {
        if (validation.status !== "valid" || !repos || !selectedRepoId) return;
        const repo = repos.find((r) => r.id === selectedRepoId);
        if (!repo) return;

        setIsSaving(true);
        setSaveError(null);
        try {
            await FeedbackBackendsClientGhost.saveGithubBackend({
                data: {
                    instanceId,
                    pat,
                    repoFullName: repo.fullName,
                    repoId: repo.id,
                },
            });
            onSaved();
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Unbekannter Fehler";
            setSaveError(message);
        } finally {
            setIsSaving(false);
        }
    };

    const classicScopes =
        validation.status === "valid" ? validation.classicScopes : null;
    const hasClassicScopeWarning =
        classicScopes !== null &&
        !classicScopes.includes("repo") &&
        !classicScopes.includes("public_repo");

    const canSave =
        validation.status === "valid" && !!selectedRepoId && !isSaving;

    return (
        <Section>
            <Header>
                <Heading>GitHub konfigurieren</Heading>
            </Header>

            <Text>
                Glasspane legt Feedback als GitHub Issue an. Erstelle dafür auf
                GitHub einen Fine-grained Personal Access Token. Der folgende
                Link füllt Name und Issues-Berechtigung bereits aus — du musst
                danach nur noch Ziel-Repository und Laufzeit wählen:{" "}
                <Link
                    href="https://github.com/settings/personal-access-tokens/new?name=Glasspane&description=Feedback+Backend+for+Glasspane+Instance&issues=write"
                    target="_blank"
                    rel="noreferrer noopener"
                >
                    Token auf GitHub erstellen
                </Link>
                .
            </Text>
            <Text>
                Wähle im Formular unter{" "}
                <InlineCode>Repository access</InlineCode> die Option{" "}
                <InlineCode>Only select repositories</InlineCode> und das
                Ziel-Repository aus. Die Berechtigung{" "}
                <InlineCode>Issues: Read and write</InlineCode> ist bereits
                vorausgewählt.
            </Text>

            <TextField
                value={pat}
                onChange={(value: string) => {
                    setPat(value);
                    if (validation.status !== "idle") {
                        resetValidation();
                    }
                }}
                type="password"
                isDisabled={validation.status === "validating" || isSaving}
                isRequired
            >
                <Label>Personal Access Token</Label>
                <FieldDescription>
                    Der Token wird verschlüsselt gespeichert und nur vom
                    Glasspane-Container verwendet.
                </FieldDescription>
            </TextField>

            {validation.status === "idle" && (
                <Button
                    onPress={handleValidate}
                    isDisabled={!pat.trim()}
                    color="accent"
                >
                    Token prüfen
                </Button>
            )}

            {validation.status === "validating" && (
                <Text>
                    <LoadingSpinner /> Token wird geprüft...
                </Text>
            )}

            {validation.status === "invalid" && (
                <Alert status="danger">
                    <Heading>Token ungültig</Heading>
                    <Text>
                        {validation.reason === "invalid-token" &&
                            "Das Token wurde von GitHub nicht akzeptiert. Bitte prüfe, ob du den richtigen Token kopiert hast."}
                        {validation.reason === "rate-limit" &&
                            "GitHub hat das API-Rate-Limit erreicht. Bitte später erneut versuchen."}
                        {validation.reason === "unknown" &&
                            (validation.detail
                                ? `Beim Prüfen des Tokens ist ein Fehler aufgetreten: ${validation.detail}`
                                : "Beim Prüfen des Tokens ist ein unbekannter Fehler aufgetreten.")}
                    </Text>
                </Alert>
            )}

            {validation.status === "valid" && (
                <>
                    <Alert status="success">
                        <Heading>
                            Token gültig — verbunden als @{validation.login}
                        </Heading>
                        {validation.tokenExpiresAt && (
                            <Text>
                                Token läuft ab am{" "}
                                {new Date(
                                    validation.tokenExpiresAt,
                                ).toLocaleDateString("de-DE")}
                                .
                            </Text>
                        )}
                    </Alert>

                    {hasClassicScopeWarning && (
                        <Alert status="warning">
                            <Heading>Scope möglicherweise zu klein</Heading>
                            <Text>
                                Der Token hat keinen{" "}
                                <InlineCode>repo</InlineCode>
                                -Scope. Falls das Anlegen von Issues
                                fehlschlägt, erzeuge ein Token mit passendem
                                Scope.
                            </Text>
                        </Alert>
                    )}

                    {repos && repos.length === 0 && (
                        <Alert status="warning">
                            <Text>
                                Für diesen Token wurden keine zugreifbaren
                                Repositories gefunden.
                            </Text>
                        </Alert>
                    )}

                    {repos && repos.length > 0 && (
                        <ComboBox
                            selectedKey={selectedRepoId}
                            onSelectionChange={(key: Key | null) =>
                                setSelectedRepoId(key?.toString() ?? null)
                            }
                            isDisabled={isSaving}
                            isRequired
                        >
                            <Label>Repository</Label>
                            <FieldDescription>
                                Wähle das Repository aus, in dem Feedback-Issues
                                angelegt werden sollen.
                            </FieldDescription>
                            {repos.map((repo) => (
                                <Option key={repo.id} value={repo.id}>
                                    {repo.fullName}
                                </Option>
                            ))}
                        </ComboBox>
                    )}
                </>
            )}

            {saveError && (
                <Alert status="danger">
                    <Heading>Speichern fehlgeschlagen</Heading>
                    <Text>{saveError}</Text>
                </Alert>
            )}

            <Header>
                {onCancel && (
                    <Button
                        color="secondary"
                        variant="soft"
                        onPress={onCancel}
                        isDisabled={isSaving}
                    >
                        Abbrechen
                    </Button>
                )}
                <Button
                    onPress={handleSave}
                    color="accent"
                    isDisabled={!canSave}
                >
                    {isSaving ? "Speichern..." : "Speichern"}
                </Button>
            </Header>
        </Section>
    );
};
