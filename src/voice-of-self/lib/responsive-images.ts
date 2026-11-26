import { withBase } from "../../lib/paths";

/**
 * Pre-sized artwork served from `public/images/`. Each entry describes files that
 * already exist on disk as `<basePath>-<width>.<avif|webp>` plus one fallback
 * (`<basePath>-<fallbackWidth>.<fallbackFormat>`) for browsers without AVIF/WebP.
 * Re-export the sources at these widths whenever the artwork changes.
 */
export interface ResponsiveImage {
  basePath: string;
  widths: readonly number[];
  fallbackWidth: number;
  fallbackFormat: "png" | "jpg";
  /** Intrinsic aspect ratio of the artwork, used for width/height attributes. */
  intrinsicWidth: number;
  intrinsicHeight: number;
}

const portraitArtwork = { intrinsicWidth: 1024, intrinsicHeight: 1536 } as const;

export const responsiveImages = {
  reflectionStoryWoman: {
    basePath: "/images/main/reflection-story-woman",
    widths: [480, 768, 1024],
    fallbackWidth: 768,
    fallbackFormat: "png",
    ...portraitArtwork,
  },
  reflectionStoryMan: {
    basePath: "/images/main/reflection-story-man",
    widths: [480, 768, 1024],
    fallbackWidth: 768,
    fallbackFormat: "png",
    ...portraitArtwork,
  },
  stressSilhouette: {
    basePath: "/images/why-it-matters/stress-silhouette",
    widths: [320, 512],
    fallbackWidth: 512,
    fallbackFormat: "png",
    ...portraitArtwork,
  },
  speakVoiceReflection: {
    basePath: "/images/how-it-works/speak-voice-reflection",
    widths: [320, 512, 768],
    fallbackWidth: 512,
    fallbackFormat: "jpg",
    ...portraitArtwork,
  },
  noticeRecurringPatterns: {
    basePath: "/images/how-it-works/notice-recurring-patterns",
    widths: [320, 512, 768],
    fallbackWidth: 512,
    fallbackFormat: "jpg",
    ...portraitArtwork,
  },
  seeWhatChanged: {
    basePath: "/images/how-it-works/see-what-changed",
    widths: [320, 512, 768],
    fallbackWidth: 512,
    fallbackFormat: "jpg",
    ...portraitArtwork,
  },
} satisfies Record<string, ResponsiveImage>;

export const getResponsiveSrcset = (image: ResponsiveImage, format: "avif" | "webp") =>
  image.widths.map((width) => `${withBase(`${image.basePath}-${width}.${format}`)} ${width}w`).join(", ");

export const getResponsiveFallbackSrc = (image: ResponsiveImage) =>
  withBase(`${image.basePath}-${image.fallbackWidth}.${image.fallbackFormat}`);
