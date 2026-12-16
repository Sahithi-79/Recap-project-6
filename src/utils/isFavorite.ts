import type { ArtPieceInfo } from "../types";

export default function isFavorite(
  artPiecesInfo: ArtPieceInfo[],
  slug: string
): boolean {
  return artPiecesInfo.find((info) => info.slug === slug)?.isFavorite ?? false;
}
