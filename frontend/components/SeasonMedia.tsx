export const seasonPhotos = [
  { id: "season-1", category: "orchard", en: "Mango trees in bloom", mr: "मोहोरलेली आमराई" },
  { id: "season-2", category: "orchard", en: "Green mangoes on the branch", mr: "फांदीवर लगडलेल्या कैऱ्या" },
  { id: "season-3", position: "85% center", category: "orchard", en: "Checking the fruit in the orchard", mr: "बागेत फळांची पाहणी" },
  { id: "season-4", position: "10% center", category: "harvest", en: "Sorting the harvest by hand", mr: "हाताने आंब्यांची प्रतवारी" },
  { id: "season-5", category: "harvest", en: "Packed Devgad Hapus", mr: "पेटीतील देवगड हापूस" },
  { id: "season-6", category: "harvest", en: "Ripe Alphonso, freshly sliced", mr: "पिकलेल्या हापूसच्या फोडी" },
].map(photo => {
  const portrait = photo.id === "season-2" || photo.id === "season-6";
  const width = portrait ? 960 : 1280;
  return { ...photo, width, height: portrait ? 1280 : 960, widths: [400, 800, width] };
});

export function photoSources(photo: { id: string | number; widths: number[] }) {
  const path = (width: number) => `/images/gallery-edited/${photo.id}-${width}.webp`;
  return { src: path(photo.widths[0]), srcSet: photo.widths.map(w => `${path(w)} ${w}w`).join(", ") };
}

const films = {
  orchard: ["Green mangoes in the Naringre orchard", "नारिंग्रेच्या बागेतील कैऱ्या"],
  walk: ["A walk beneath the mango trees", "आमराईत फेरफटका"],
  exhibition: ["Hapus gift boxes at the exhibition", "प्रदर्शनातील हापूसच्या भेटपेट्या"],
};

export function SeasonFilm({ clip, mr }: { clip: keyof typeof films; mr: boolean }) {
  const base = `/media/season/${clip}`;
  const label = films[clip][mr ? 1 : 0];
  const wide = clip === "orchard";
  return <figure className="season-film" style={{ maxWidth: wide ? 1024 : 320 }}>
    <video controls muted playsInline preload="none" poster={base + ".webp"} src={base + ".mp4"}
      aria-label={label} width={wide ? 1024 : 576} height={wide ? 576 : 1024} />
    <figcaption>{label}</figcaption>
  </figure>;
}
