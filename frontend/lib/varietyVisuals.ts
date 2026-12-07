import type { Product } from "./products";

type Profile = {
  legacy: string;
  photo?: string;
  en: string;
  mr: string;
};

export const profiles: Record<string, Profile> = {
  payri: { legacy: "crate-straw", photo: "payri", en: "Rounded fruit with a pronounced beak and juicy, aromatic flesh.", mr: "गोलसर आकार, उठावदार टोक आणि सुगंधी, रसाळ गर." },
  "devgad-hapus-alphonso": { legacy: "devgad-hapus", photo: "alphonso", en: "Broad shoulders taper towards the tip. The ripe skin takes on a warm golden colour.", mr: "वरचा भाग रुंद आणि निमुळते टोक. पिकल्यावर सालीला सोनेरी रंग येतो." },
  ratna: { legacy: "crate-straw", en: "A Konkan cross of Neelum and Alphonso, prized for its smooth, fibreless flesh.", mr: "नीलम आणि हापूस यांच्या संकरातून विकसित झालेला कोकणचा तंतुविरहित आंबा." },
  "kesar-mango": { legacy: "kesar-mango", photo: "kesar", en: "An oblong mango with richly coloured, saffron-orange flesh.", mr: "लांबट आकार आणि गडद केशरी रंगाचा गर ही केसरची ओळख." },
};

export function varietyImage(p: Pick<Product, "slug" | "image_url">) {
  const profile = profiles[p.slug];
  if (!profile || (p.image_url && p.image_url !== `/images/${profile.legacy}.jpg`)) return p.image_url;
  return profile.photo ? `/images/varieties/${profile.photo}-selection.jpg` : undefined;
}
