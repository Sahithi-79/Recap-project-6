import { Link } from "react-router";

import FavoriteButton from "./FavoriteButton";

type ArtPieceDetailsProps = {
  image: string;
  title: string;
  artist: string;
  year: string;
  genre: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

export default function ArtPieceDetails({
  image,
  title,
  artist,
  year,
  genre,
  isFavorite,
  onToggleFavorite,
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
      <Link to="/art-pieces">← Back to gallery</Link>
    </article>
  );
}
