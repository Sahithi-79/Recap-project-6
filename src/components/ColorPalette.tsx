type ColorPaletteProps = {
  colors: string[];
};

export default function ColorPalette({ colors }: ColorPaletteProps) {
  return (
    <section aria-labelledby="color-palette-heading">
      <h2 id="color-palette-heading">Color palette</h2>
      <ul className="palette" aria-labelledby="color-palette-heading">
        {colors.map((color, index) => (
          <li
            key={`${color}-${index}`}
            aria-label={color}
            title={color}
            style={{ backgroundColor: color }}
          />
        ))}
      </ul>
    </section>
  );
}
