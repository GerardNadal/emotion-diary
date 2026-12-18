import { redirect } from "next/navigation";
// "Mi diario" merged into "Mi evolución"; keep old links working.
export default function HistoryPage() {
  redirect("/insights");
}
