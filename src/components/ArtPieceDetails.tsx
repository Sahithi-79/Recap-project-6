import { Link } from "react-router";

import type { ArtPieceComment } from "../types";
import ColorPalette from "./ColorPalette";
import CommentForm from "./CommentForm";
import Comments from "./Comments";
import FavoriteButton from "./FavoriteButton";

type ArtPieceDetailsProps = {
  image: string;
  title: string;
  artist: string;
  year: string;
  genre: string;
  colors: string[];
  isFavorite: boolean;
  onToggleFavorite: () => void;
  comments: ArtPieceComment[];
  onSubmitComment: (text: string) => void;
};

export default function ArtPieceDetails({
  image,
  title,
  artist,
  year,
  genre,
  colors,
  isFavorite,
  onToggleFavorite,
  comments,
  onSubmitComment,
}: ArtPieceDetailsProps) {
  return (
    <article
      className={
        isFavorite ? "art-piece details is-favorite" : "art-piece details"
      }
    >
      <div className="details-image">
        <img src={image} alt={`${title} by ${artist}`} />
        <FavoriteButton
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
        />
      </div>
      <h1>{title}</h1>
      <p>{artist}</p>
      <p>Year: {year}</p>
      <p>Genre: {genre}</p>
      <ColorPalette colors={colors} />
      <div className="comments-panel">
        <Comments comments={comments} />
        <CommentForm onSubmitComment={onSubmitComment} />
      </div>
      <Link to="/art-pieces">← Back to gallery</Link>
    </article>
  );
}
