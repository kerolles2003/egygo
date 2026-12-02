// Place/attraction images arrive either as plain URL strings (seeded data)
// or as Cloudinary objects { url, publicId } (uploaded images).
export type ImageRef = string | { url: string; publicId?: string } | null | undefined;

export const imageUrl = (img: ImageRef): string | undefined =>
    typeof img === 'string' ? img : img?.url;
