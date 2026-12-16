import { render, screen } from "@testing-library/react";

import ArtPiecePreview from "./ArtPiecePreview";

const piece = {
  image: "https://example.com/wheat-field.jpg",
  title: "Wheat Field with Cypresses",
  artist: "Vincent van Gogh",
};

function renderPreview(isFavorite = false) {
  render(
    <ArtPiecePreview
      image={piece.image}
      title={piece.title}
      artist={piece.artist}
      isFavorite={isFavorite}
    />
  );
}

test("displays the image of the art piece", () => {
  renderPreview();

  const image = screen.getByRole("img", {
    name: "Wheat Field with Cypresses by Vincent van Gogh",
  });
  expect(image).toHaveAttribute("src", piece.image);
});

test("displays the title of the art piece", () => {
  renderPreview();

  expect(
    screen.getByRole("heading", { name: "Wheat Field with Cypresses" })
  ).toBeInTheDocument();
});

test("displays the artist's name of the art piece", () => {
  renderPreview();

  expect(screen.getByText("Vincent van Gogh")).toBeInTheDocument();
});

test("highlights a favorite art piece", () => {
  renderPreview(true);

  expect(screen.getByRole("article")).toHaveClass("is-favorite");
});

test("does not highlight a non-favorite art piece", () => {
  renderPreview(false);

  expect(screen.getByRole("article")).not.toHaveClass("is-favorite");
});
