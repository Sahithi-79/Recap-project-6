import { useParams } from "react-router";

import type { ArtPiece, ArtPieceInfo } from "../types";
import isFavorite from "../utils/isFavorite";
import ArtPieceDetails from "./ArtPieceDetails";

type ArtPieceDetailsPageProps = {
  pieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function ArtPieceDetailsPage({
  pieces,
  artPiecesInfo,
  onToggleFavorite,
}: ArtPieceDetailsPageProps) {
  const { slug } = useParams();
  const piece = pieces.find((artPiece) => artPiece.slug === slug);

  if (!piece) {
    return <h1>Art piece not found</h1>;
  }

  return (
    <ArtPieceDetails
      image={piece.imageSource}
      title={piece.name}
      artist={piece.artist}
      year={piece.year}
      genre={piece.genre}
      isFavorite={isFavorite(artPiecesInfo, piece.slug)}
      onToggleFavorite={() => onToggleFavorite(piece.slug)}
    />
  );
}
