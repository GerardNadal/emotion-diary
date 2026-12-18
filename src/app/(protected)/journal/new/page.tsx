import { PageHeading } from "@/components/page-heading";
import { EmotionForm } from "@/modules/journal/emotion-form";
import { parseMood } from "@/modules/journal/emotions";
import { redirect } from "next/navigation";
import { requireProfile } from "@/modules/auth/session";
import { todayEntries } from "@/modules/journal/actions";
import { navigationForRole } from "@/modules/shared/navigation";
export default async function NewEntryPage({
  searchParams,
}: {
  searchParams: Promise<{ mood?: string | string[] }>;
}) {
  const profile = await requireProfile();
  // "Mi espacio": today's summary and "Para ti" live there.
  const home = navigationForRole(profile.role).personal[0].href;
  const today = await todayEntries();
  // One entry per day.
  if (today.ok && today.data.entries.length) redirect(home);
  const { mood } = await searchParams;
  const initialMood = parseMood(mood);
  return (
    <>
      <PageHeading
        title="Dale espacio a lo que sientes"
      />
      <EmotionForm key={initialMood} initialMood={initialMood} home={home} />
    </>
  );
}
