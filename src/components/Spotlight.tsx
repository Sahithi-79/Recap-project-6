import FavoriteButton from "./FavoriteButton";

type SpotlightProps = {
  image: string;
  title: string;
  artist: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

export default function Spotlight({
  image,
  title,
  artist,
  isFavorite,
  onToggleFavorite,
}: SpotlightProps) {
  return (
    <>
      <h1>Spotlight</h1>
      <article
        className={
          isFavorite ? "art-piece spotlight is-favorite" : "art-piece spotlight"
        }
      >
        <img src={image} alt={`${title} by ${artist}`} />
        <FavoriteButton
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
        />
        <p>{artist}</p>
      </article>
    </>
  );
}
