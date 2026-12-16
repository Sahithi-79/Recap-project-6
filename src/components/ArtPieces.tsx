import { Link } from "react-router";

import type { ArtPiece } from "../types";
import ArtPiecePreview from "./ArtPiecePreview";

type ArtPiecesProps = {
  pieces: ArtPiece[];
};

export default function ArtPieces({ pieces }: ArtPiecesProps) {
  return (
    <>
      <h1>Gallery</h1>
      <ul className="art-list">
        {pieces.map((piece) => (
          <li key={piece.slug}>
            <Link to={`/art-pieces/${piece.slug}`}>
              <ArtPiecePreview
                image={piece.imageSource}
                title={piece.name}
                artist={piece.artist}
              />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
