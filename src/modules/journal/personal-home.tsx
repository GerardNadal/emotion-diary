import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { buttonVariants } from "@/components/ui/button";
import { MoodShortcuts } from "./mood-shortcuts";
import { PersonalWeek } from "./personal-week";
import { todayEntries } from "./actions";
import { moods, emotions, categoryLabel, reasonLabel } from "./emotions";
import { RecommendationPanel } from "@/modules/ai/recommendation-panel";

export async function PersonalHome({ name }: { name: string }) {
  const today = await todayEntries();
  const entries = today.ok ? today.data.entries : [];
  const time = new Intl.DateTimeFormat("es", {
    timeStyle: "short",
    timeZone: today.ok ? today.data.timezone : "Europe/Madrid",
  });
  const emotionLabel = (value: string) =>
    emotions.find((e) => e.value === value)?.label ?? "Mi momento";
  const latest = entries[0];
  const mood = moods.find((m) => m.value === latest?.mood);
  return (
    <>
      <PageHeading
        title={`Hola, ${name.split(/\s+/)[0]}`}
        description="Un momento para ti, en medio de tu día."
      />
      {latest ? (
        <section className="mood-panel" aria-labelledby="today-title">
          <h2 id="today-title">Tu registro de hoy</h2>
          <p>Hoy ya has dado espacio a lo que sientes.</p>
          <div className="today-summary">
            <span
              className="emotion-face"
              data-emotion={mood?.color}
              aria-hidden="true"
            >
              {mood?.emoji}
            </span>
            <div>
              <strong>
                {mood?.label ?? "Mi momento"} · {emotionLabel(latest.emotion)}
              </strong>
              <span>
                {latest.category
                  ? `${categoryLabel(latest.category)}${latest.reason ? ` · ${reasonLabel(latest.reason)}` : ""}`
                  : "Sin motivo indicado"}
              </span>
              <time dateTime={latest.occurred_at}>
                A las {time.format(new Date(latest.occurred_at))}
              </time>
            </div>
          </div>
          <div className="form-actions">
            <Link
              className={buttonVariants({ variant: "outline" })}
              href={`/journal/${latest.id}`}
            >
              Ver entrada
            </Link>
            <Link className={buttonVariants()} href={`/journal/${latest.id}/edit`}>
              Editar
            </Link>
          </div>
        </section>
      ) : (
        <section className="mood-panel" aria-labelledby="mood-title">
          <h2 id="mood-title">¿Cómo te sientes hoy?</h2>
          <p>Todas las emociones tienen su lugar.</p>
          <MoodShortcuts />
          <Link className={buttonVariants()} href="/journal/new">
            Registrar cómo me siento
            <ArrowRight data-icon="inline-end" />
          </Link>
        </section>
      )}
      {latest ? (
        <section aria-labelledby="for-you-title">
          <h2 id="for-you-title" className="evolution-section-heading">
            Para ti
          </h2>
          <RecommendationPanel key={latest.id} entryId={latest.id} />
        </section>
      ) : null}
      <PersonalWeek />
    </>
  );
}
