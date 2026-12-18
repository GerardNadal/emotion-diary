"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { generateRecommendation } from "./actions";
import { RecommendationCards } from "./recommendation-cards";
import type { RecommendationResult } from "./contracts";

// "Para ti": asks right away and shows only the quote and the songs.
// The server's rate limit and 15-minute cache cap repeat calls.
export function RecommendationPanel({ entryId }: { entryId: string }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const busy = useRef(false);
  async function generate() {
    if (busy.current) return;
    busy.current = true; setPending(true); setResult(null);
    try { setResult(await generateRecommendation({ entryId, shareText: false })); }
    catch { setResult({ ok: false, message: "No se ha podido conectar. Puedes reintentarlo." }); }
    finally { busy.current = false; setPending(false); }
  }
  useEffect(() => {
    queueMicrotask(() => void generate());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <>
    {pending ? <p className="metric-note" role="status">Preparando tu frase y tus canciones…</p> : null}
    {result && !result.ok ? <p role="alert">{result.message} <Button variant="outline" size="sm" onClick={generate}>Reintentar</Button></p> : null}
    <RecommendationCards result={result} />
    <p className="metric-note">Para estas sugerencias se envían a OpenAI el ánimo, la emoción, la categoría y el motivo de tu entrada.</p>
  </>;
}
