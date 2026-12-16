import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import type { ArtPiece } from "../types";
import ArtPieces from "./ArtPieces";

const pieces: ArtPiece[] = [
  {
    slug: "wheat-field-with-cypresses",
    artist: "Vincent van Gogh",
    name: "Wheat Field with Cypresses",
    imageSource: "https://example.com/wheat-field.jpg",
    year: "1889",
    genre: "Landscape Painting",
  },
  {
    slug: "the-harvesters",
    artist: "Pieter Bruegel the Elder",
    name: "The Harvesters",
    imageSource: "https://example.com/the-harvesters.jpg",
    year: "1565",
    genre: "Genre Painting",
  },
  {
    slug: "the-great-wave",
    artist: "Katsushika Hokusai",
    name: "The Great Wave off Kanagawa",
    imageSource: "https://example.com/the-great-wave.jpg",
    year: "1831",
    genre: "Ukiyo-e",
  },
];

function renderArtPieces() {
  render(
    <MemoryRouter>
      <ArtPieces pieces={pieces} />
    </MemoryRouter>
  );
}

test("displays all art pieces in a list", () => {
  renderArtPieces();

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(pieces.length);
});

test("displays the title of every art piece", () => {
  renderArtPieces();

  for (const piece of pieces) {
    expect(
      screen.getByRole("heading", { name: piece.name })
    ).toBeInTheDocument();
  }
});

test("links every art piece to its details page", () => {
  renderArtPieces();

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  pieces.forEach((piece, index) => {
    expect(within(items[index]).getByRole("link")).toHaveAttribute(
      "href",
      `/art-pieces/${piece.slug}`
    );
  });
});
