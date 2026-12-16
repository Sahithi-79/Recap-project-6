type SpotlightProps = {
  image: string;
  title: string;
  artist: string;
};

export default function Spotlight({ image, title, artist }: SpotlightProps) {
  return (
    <>
      <h1>Spotlight</h1>
      <article className="art-piece spotlight">
        <img src={image} alt={`${title} by ${artist}`} />
        <p>{artist}</p>
      </article>
    </>
  );
}
