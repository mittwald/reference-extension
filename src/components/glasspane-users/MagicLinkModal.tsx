import {
    ActionGroup,
    Alert,
    Button,
    CodeBlock,
    Content,
    DatePicker,
    FieldDescription,
    Heading,
    Label,
    Modal,
    Section,
    Text,
} from "@mittwald/flow-remote-react-components";
import { useEffect, useState } from "react";
import type { GlasspaneUser } from "@/db/schema";
import { GlasspaneUsersClientGhost } from "@/ghosts.ts";

interface MagicLinkModalProps {
    user: GlasspaneUser | null;
    controller: { close: () => void };
}

interface GeneratedLink {
    url: string;
    expiresAt: string;
}

// The remote-dom bridge strips method prototypes, so the Aria DateValue
// that the Flow DatePicker emits arrives on our side as a plain object with
// year/month/day[/hour/minute/second/millisecond] fields (1-based month). We
// accept either an object or an ISO string to stay resilient.
interface PickedDatePayload {
    year?: number;
    month?: number;
    day?: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
    timeZone?: string;
    offset?: number;
}
type OpaqueDateValue = PickedDatePayload | string | null;

function dateValueToDate(value: OpaqueDateValue): Date | null {
    if (!value) return null;

    if (typeof value === "string") {
        const cleaned = value.replace(/\[[^\]]*\]$/, "");
        const parsed = new Date(cleaned);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    if (typeof value === "object" && typeof value.year === "number") {
        const year = value.year;
        const monthZeroBased = (value.month ?? 1) - 1;
        const day = value.day ?? 1;
        const hour = value.hour ?? 0;
        const minute = value.minute ?? 0;
        const second = value.second ?? 0;
        const ms = value.millisecond ?? 0;
        const parsed = new Date(
            year,
            monthZeroBased,
            day,
            hour,
            minute,
            second,
            ms,
        );
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    return null;
}

export const MagicLinkModal = ({ user, controller }: MagicLinkModalProps) => {
    const [pickedDate, setPickedDate] = useState<OpaqueDateValue>(null);
    const [generated, setGenerated] = useState<GeneratedLink | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Reset everything when the modal is reopened for a new user.
    // biome-ignore lint/correctness/useExhaustiveDependencies: reset when user changes
    useEffect(() => {
        setPickedDate(null);
        setGenerated(null);
        setIsGenerating(false);
        setError(null);
    }, [user?.id]);

    if (!user) {
        return null;
    }

    const expiryDate = dateValueToDate(pickedDate);
    const expiresInSeconds = expiryDate
        ? Math.floor((expiryDate.getTime() - Date.now()) / 1000)
        : 0;
    const isExpiryValid = expiresInSeconds >= 60;

    const handleGenerate = async () => {
        if (!isExpiryValid) return;
        setIsGenerating(true);
        setError(null);
        try {
            const result = await GlasspaneUsersClientGhost.generateMagicLink({
                data: {
                    userId: user.id,
                    expiresInSeconds,
                },
            });
            setGenerated({
                url: result.url,
                expiresAt: result.expiresAt,
            });
        } catch (err) {
            console.error("Magic link generation failed:", err);
            setError(err instanceof Error ? err.message : "Unbekannter Fehler");
        } finally {
            setIsGenerating(false);
        }
    };

    if (generated) {
        return (
            <Modal controller={controller}>
                <Heading>
                    Magic Link für {user.firstName} {user.lastName}
                </Heading>
                <Content>
                    <Section>
                        <Text>
                            Sende diesen Link an den Nutzer. Beim Aufruf wird er
                            direkt in der Glasspane-Instanz authentifiziert.
                            Gültig bis{" "}
                            <strong>
                                {new Date(generated.expiresAt).toLocaleString(
                                    "de-DE",
                                )}
                            </strong>
                            .
                        </Text>
                        <CodeBlock
                            code={generated.url}
                            copyable
                            wrapLongLines
                        />
                    </Section>
                </Content>
                <ActionGroup>
                    <Button
                        color="secondary"
                        variant="soft"
                        onPress={controller.close}
                    >
                        Schließen
                    </Button>
                </ActionGroup>
            </Modal>
        );
    }

    return (
        <Modal controller={controller}>
            <Heading>
                Magic Link für {user.firstName} {user.lastName}
            </Heading>
            <Content>
                <Section>
                    <Text>
                        Wähle, bis wann der Magic Link gültig sein soll. Ein
                        Nutzer kann sich nach Ablauf der Zeit nicht mehr mit
                        diesem Link anmelden.
                    </Text>
                    <DatePicker
                        granularity="minute"
                        onChange={(value: unknown) =>
                            setPickedDate(value as OpaqueDateValue)
                        }
                        isRequired
                        isDisabled={isGenerating}
                    >
                        <Label>Gültig bis</Label>
                        <FieldDescription>
                            Datum und Uhrzeit im lokalen Zeitbereich.
                        </FieldDescription>
                    </DatePicker>

                    {pickedDate && !isExpiryValid && (
                        <Alert status="warning">
                            <Text>
                                Das gewählte Ablaufdatum liegt in der
                                Vergangenheit oder zu nah an jetzt. Bitte
                                mindestens eine Minute in der Zukunft wählen.
                            </Text>
                        </Alert>
                    )}

                    {error && (
                        <Alert status="danger">
                            <Heading>
                                Magic Link konnte nicht erzeugt werden
                            </Heading>
                            <Text>{error}</Text>
                        </Alert>
                    )}
                </Section>
            </Content>
            <ActionGroup>
                <Button
                    color="secondary"
                    variant="soft"
                    onPress={controller.close}
                    isDisabled={isGenerating}
                >
                    Abbrechen
                </Button>
                <Button
                    onPress={handleGenerate}
                    color="accent"
                    isDisabled={!isExpiryValid || isGenerating}
                >
                    {isGenerating ? "Erzeuge..." : "Erzeugen"}
                </Button>
            </ActionGroup>
        </Modal>
    );
};
