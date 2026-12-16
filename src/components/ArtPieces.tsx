import { Link } from "react-router";

import type { ArtPiece, ArtPieceInfo } from "../types";
import isFavorite from "../utils/isFavorite";
import ArtPiecePreview from "./ArtPiecePreview";
import FavoriteButton from "./FavoriteButton";

type ArtPiecesProps = {
  title: string;
  pieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function ArtPieces({
  title,
  pieces,
  artPiecesInfo,
  onToggleFavorite,
}: ArtPiecesProps) {
  return (
    <>
      <h1>{title}</h1>
      <ul className="art-list">
        {pieces.map((piece) => {
          const isPieceFavorite = isFavorite(artPiecesInfo, piece.slug);
          return (
            <li key={piece.slug}>
              <Link to={`/art-pieces/${piece.slug}`}>
                <ArtPiecePreview
                  image={piece.imageSource}
                  title={piece.name}
                  artist={piece.artist}
                  isFavorite={isPieceFavorite}
                />
              </Link>
              <FavoriteButton
                isFavorite={isPieceFavorite}
                onToggleFavorite={() => onToggleFavorite(piece.slug)}
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}
