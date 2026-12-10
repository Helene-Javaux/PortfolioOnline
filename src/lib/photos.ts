import type { ImageMetadata } from 'astro';

/**
 * Découverte automatique des photos.
 *
 * Toutes les images placées dans src/assets/photos/** sont détectées ici.
 * Les photos d'une galerie sont triées par nom de fichier (tri naturel :
 * photo-2 avant photo-10) — il suffit donc de nommer les fichiers dans
 * l'ordre souhaité (ex: 01-xxx.jpg, 02-yyy.jpg).
 */
const modules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/photos/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}',
  { eager: true },
);

const byPath = new Map<string, ImageMetadata>(
  Object.entries(modules).map(([path, mod]) => [
    path.replace('/src/assets/photos/', ''),
    mod.default,
  ]),
);

const collator = new Intl.Collator('fr', { numeric: true });

/** Dossiers de galeries sous src/assets/photos/. */
export type GalleryCategory = 'projects' | 'services' | 'reportages';

/**
 * Photos d'une galerie avec leur nom de fichier, triées
 * (utile pour retrouver un texte alternatif déclaré dans le YAML).
 */
export function galleryFiles(
  category: GalleryCategory,
  slug: string,
): { file: string; image: ImageMetadata }[] {
  const prefix = `${category}/${slug}/`;
  return [...byPath.entries()]
    .filter(([path]) => path.startsWith(prefix))
    .sort(([a], [b]) => collator.compare(a, b))
    .map(([path, image]) => ({ file: path.slice(prefix.length), image }));
}

/** Photos d'une galerie, ex: galleryPhotos('projects', 'wild-care'). */
export function galleryPhotos(
  category: GalleryCategory,
  slug: string,
): ImageMetadata[] {
  return galleryFiles(category, slug).map(({ image }) => image);
}

/** Photo précise par chemin relatif à src/assets/photos/, ex: 'about/portrait.jpg'. */
export function photo(path: string): ImageMetadata {
  const image = byPath.get(path);
  if (!image) {
    throw new Error(
      `Photo introuvable : "src/assets/photos/${path}". Vérifie le chemin dans le fichier YAML.`,
    );
  }
  return image;
}

/** Vignette (cover) d'une galerie déclarée dans son fichier YAML. */
export function galleryCover(
  category: GalleryCategory,
  slug: string,
  cover: string,
): ImageMetadata {
  return photo(`${category}/${slug}/${cover}`);
}

/**
 * Photos mises en avant d'un service (gallery wall de la page Prestations).
 * Utilise `featured` si renseigné, complète avec la cover puis les
 * premières photos du dossier pour toujours en renvoyer `count`.
 */
export function galleryFeatured(
  category: GalleryCategory,
  slug: string,
  cover: string,
  featured: string[] = [],
  count = 3,
): ImageMetadata[] {
  const chosen = featured.map((file) => photo(`${category}/${slug}/${file}`));
  const candidates = [galleryCover(category, slug, cover), ...galleryPhotos(category, slug)];
  for (const image of candidates) {
    if (chosen.length >= count) break;
    if (!chosen.includes(image)) chosen.push(image);
  }
  return chosen;
}
