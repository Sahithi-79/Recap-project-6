import type { ArtPiece } from "../types";

export default function getRandomArtPiece(pieces: ArtPiece[]): ArtPiece {
  return pieces[Math.floor(Math.random() * pieces.length)];
}
