type ArtPiecePreviewProps = {
  image: string;
  title: string;
  artist: string;
  isFavorite: boolean;
};

export default function ArtPiecePreview({
  image,
  title,
  artist,
  isFavorite,
}: ArtPiecePreviewProps) {
  return (
    <article className={isFavorite ? "art-piece is-favorite" : "art-piece"}>
      <img src={image} alt={`${title} by ${artist}`} />
      <h2>{title}</h2>
      <p>{artist}</p>
    </article>
  );
}
