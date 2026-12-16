import { useParams } from "react-router";

import type { ArtPiece } from "../types";
import ArtPieceDetails from "./ArtPieceDetails";

type ArtPieceDetailsPageProps = {
  pieces: ArtPiece[];
};

export default function ArtPieceDetailsPage({
  pieces,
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
    />
  );
}
