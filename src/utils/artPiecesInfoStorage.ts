import type { ArtPieceInfo } from "../types";

export const ART_PIECES_INFO_KEY = "art-pieces-info";

// Missing or unreadable data counts as "nothing saved yet".
export function loadArtPiecesInfo(): ArtPieceInfo[] {
  const saved = localStorage.getItem(ART_PIECES_INFO_KEY);
  if (saved === null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as ArtPieceInfo[]) : [];
  } catch {
    return [];
  }
}

export function saveArtPiecesInfo(artPiecesInfo: ArtPieceInfo[]) {
  localStorage.setItem(ART_PIECES_INFO_KEY, JSON.stringify(artPiecesInfo));
}
