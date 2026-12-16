import type { ArtPiece, ArtPieceInfo } from "../types";
import isFavorite from "../utils/isFavorite";
import ArtPieces from "./ArtPieces";

type FavoritesPageProps = {
  pieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function FavoritesPage({
  pieces,
  artPiecesInfo,
  onToggleFavorite,
}: FavoritesPageProps) {
  const favoritePieces = pieces.filter((piece) =>
    isFavorite(artPiecesInfo, piece.slug)
  );

  if (favoritePieces.length === 0) {
    return (
      <>
        <h1>Favorites</h1>
        <p>No favorites yet.</p>
      </>
    );
  }

  return (
    <ArtPieces
      title="Favorites"
      pieces={favoritePieces}
      artPiecesInfo={artPiecesInfo}
      onToggleFavorite={onToggleFavorite}
    />
  );
}
