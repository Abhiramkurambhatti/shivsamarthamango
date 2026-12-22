import { API_URL } from "@/lib/config";

import HomeClient from "@/components/HomeClient";

export default async function Home() {
  const content = await fetch(`${API_URL}/homepage/`, {cache:"no-store"}).then(r => {
      if (!r.ok) throw new Error("Homepage settings unavailable");
      return r.json();
    }).catch(() => null);
  return <HomeClient unavailable={!content} packs={content?.packs ?? []} guides={content?.guides ?? []} />;
}
