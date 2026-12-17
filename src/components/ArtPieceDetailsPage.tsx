import { useParams } from "react-router";

import type { ArtPiece, ArtPieceInfo } from "../types";
import isFavorite from "../utils/isFavorite";
import ArtPieceDetails from "./ArtPieceDetails";

type ArtPieceDetailsPageProps = {
  pieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
  onAddComment: (slug: string, text: string) => void;
};

export default function ArtPieceDetailsPage({
  pieces,
  artPiecesInfo,
  onToggleFavorite,
  onAddComment,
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
      colors={piece.colors}
      isFavorite={isFavorite(artPiecesInfo, piece.slug)}
      onToggleFavorite={() => onToggleFavorite(piece.slug)}
      comments={
        artPiecesInfo.find((info) => info.slug === piece.slug)?.comments ?? []
      }
      onSubmitComment={(text) => onAddComment(piece.slug, text)}
    />
  );
}
