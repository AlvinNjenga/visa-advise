import { createImageUrlBuilder, isImageWithAsset, type SanityImageLike, type SanityImageSource } from '@sanity/image-url';
import type { EditorialImage } from '../editorial/types';
import { sanityClient } from './client';

const imageBuilder = createImageUrlBuilder(sanityClient);

export function urlFor(source: SanityImageSource) {
  return imageBuilder.image(source);
}

type ProjectedImage = SanityImageLike & {
  alt?: string | null;
  dimensions?: { width: number | null; height: number | null } | null;
};

export function toEditorialImage(image: ProjectedImage | null | undefined): EditorialImage | null {
  if (!isImageWithAsset(image)) return null;

  const width = image.dimensions?.width;
  const height = image.dimensions?.height;
  if (!width || !height || width < 1 || height < 1) return null;

  const crop = image.crop;
  const croppedWidth = width - Math.round(width * (crop?.left ?? 0)) - Math.round(width * (crop?.right ?? 0));
  const croppedHeight = height - Math.round(height * (crop?.top ?? 0)) - Math.round(height * (crop?.bottom ?? 0));
  if (croppedWidth < 1 || croppedHeight < 1) return null;

  const widths = [...new Set([320, 640, 960, 1280].map(size => Math.min(size, croppedWidth)))];
  const variants = widths.map(size => ({
    width: size,
    src: urlFor(image).width(size).fit('max').auto('format').url(),
  }));
  const largest = variants[variants.length - 1];

  return {
    src: largest.src,
    srcSet: variants.map(variant => `${variant.src} ${variant.width}w`).join(', '),
    alt: image.alt?.trim() ?? '',
    width: largest.width,
    height: Math.max(1, Math.round(croppedHeight * largest.width / croppedWidth)),
  };
}
