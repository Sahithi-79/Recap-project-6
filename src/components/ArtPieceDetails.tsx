import { Link } from "react-router";

type ArtPieceDetailsProps = {
  image: string;
  title: string;
  artist: string;
  year: string;
  genre: string;
};

export default function ArtPieceDetails({
  image,
  title,
  artist,
  year,
  genre,
}: ArtPieceDetailsProps) {
  return (
    <article className="art-piece details">
      <img src={image} alt={`${title} by ${artist}`} />
      <h1>{title}</h1>
      <p>{artist}</p>
      <p>Year: {year}</p>
      <p>Genre: {genre}</p>
      <Link to="/art-pieces">← Back to gallery</Link>
    </article>
  );
}
