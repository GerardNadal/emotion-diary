"use client";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { EmotionPicker } from "./emotion-picker";
import { MoodPicker } from "./mood-picker";
import {
  reasonGroups,
  type Mood,
  type Emotion,
  type Category,
} from "./emotions";
import { journalInputSchema } from "./validation";
import { saveEntry } from "./actions";
import { browserTimezone } from "./dates";
import type { JournalEntry, JournalInput } from "./types";

export function EmotionForm({
  initialMood = "",
  entry,
  home = "/journal",
}: {
  initialMood?: Mood | "";
  entry?: JournalEntry;
  home?: string;
}) {
  const router = useRouter();
  const [mood, setMood] = useState<Mood | "">(entry?.mood ?? initialMood);
  const [emotion, setEmotion] = useState<Emotion | "">(entry?.emotion ?? "");
  const [category, setCategory] = useState<Category | "">(
    entry?.category ?? "",
  );
  const [reason, setReason] = useState(entry?.reason ?? "");
  const [invalidMood, setInvalidMood] = useState(false);
  const [invalidEmotion, setInvalidEmotion] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<JournalEntry | null>(null);
  const id = useRef(entry?.id ?? "");
  const busy = useRef(false);
  const moodPicker = useRef<HTMLFieldSetElement>(null);
  const emotionPicker = useRef<HTMLFieldSetElement>(null);
  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!mood || !emotion) {
      setInvalidMood(!mood);
      setInvalidEmotion(!emotion);
      (!mood ? moodPicker : emotionPicker).current
        ?.querySelector<HTMLButtonElement>("button")
        ?.focus();
      return;
    }
    const parsed = journalInputSchema.safeParse({
      mood,
      emotion,
      intensity: entry?.intensity ?? null,
      category: category || null,
      reason: reason || null,
      // Free-text fields left the form; editing keeps what older entries already had.
      custom_reason: entry?.custom_reason ?? "",
      reflection: entry?.reflection ?? "",
      activity: entry?.activity ?? "",
      reaction: entry?.reaction ?? "",
      support: entry?.support ?? "",
      occurred_at: entry?.occurred_at ?? new Date().toISOString(),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    if (!id.current) id.current = crypto.randomUUID();
    void save(parsed.data);
  }
  async function save(review: JournalInput) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      const result = await saveEntry(
        id.current,
        review,
        !entry,
        browserTimezone(),
      );
      if (result.ok && !entry) router.push(home);
      else if (result.ok) setSaved(result.data);
      else setError(result.message);
    } catch {
      setError(
        "No se ha podido guardar. Conservamos el contenido para que puedas reintentarlo.",
      );
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  const group = reasonGroups.find((g) => g.value === category);
  if (saved)
    return (
      <section className="review-panel" aria-labelledby="saved-title">
        <h2 id="saved-title">
          {entry ? "Entrada actualizada" : "Entrada guardada"}
        </h2>
        <div className="form-actions">
          <Link
            href={`/journal/${saved.id}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Ver mi entrada
          </Link>
          <Link href="/insights" className={buttonVariants()}>
            Volver a mi evolución
          </Link>
        </div>
      </section>
    );
  return (
    <div className="journal-form-wrap">
      {error ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <form onSubmit={submit}>
        <FieldGroup>
          <FieldSet className="form-emotions" ref={moodPicker}>
            <FieldLegend>Estado de ánimo</FieldLegend>
            <MoodPicker
              value={mood}
              invalid={invalidMood}
              onChange={(v) => {
                setMood(v);
                setInvalidMood(false);
              }}
            />
            {invalidMood ? (
              <p id="mood-error" className="field-error" role="alert">
                Elige un estado de ánimo para continuar.
              </p>
            ) : null}
          </FieldSet>
          <FieldSet ref={emotionPicker}>
            <FieldLegend>Emoción específica</FieldLegend>
            <EmotionPicker
              value={emotion}
              invalid={invalidEmotion}
              onChange={(v) => {
                setEmotion(v);
                setInvalidEmotion(false);
              }}
            />
            {invalidEmotion ? (
              <p id="emotion-error" className="field-error" role="alert">
                Elige una emoción para continuar.
              </p>
            ) : null}
          </FieldSet>
          <Field>
            <FieldLabel htmlFor="category">Categoría del motivo</FieldLabel>
            <NativeSelect
              id="category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as Category | "");
                setReason("");
              }}
            >
              <NativeSelectOption value="">Sin categoría</NativeSelectOption>
              {reasonGroups.map((g) => (
                <NativeSelectOption key={g.value} value={g.value}>
                  {g.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field>
            <FieldLabel htmlFor="reason">Motivo desencadenante</FieldLabel>
            <NativeSelect
              id="reason"
              value={reason}
              disabled={!category}
              onChange={(e) => setReason(e.target.value)}
            >
              <NativeSelectOption value="">
                Sin motivo concreto
              </NativeSelectOption>
              {group?.reasons.map((r) => (
                <NativeSelectOption key={r.value} value={r.value}>
                  {r.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <div className="form-actions">
            <Link
              href={entry ? "/insights" : home}
              className={buttonVariants({ variant: "ghost" })}
            >
              {entry ? "Volver a mi evolución" : "Volver"}
            </Link>
            <Button type="submit" disabled={pending}>
              {pending ? (
                <LoaderCircle
                  className="animate-spin"
                  data-icon="inline-start"
                />
              ) : (
                <Check data-icon="inline-start" />
              )}
              {pending ? "Guardando…" : "Guardar entrada"}
            </Button>
          </div>
        </FieldGroup>
      </form>
    </div>
  );
}
