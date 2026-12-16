import { render, screen, within } from "@testing-library/react";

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

test("displays all art pieces in a list", () => {
  render(<ArtPieces pieces={pieces} />);

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(pieces.length);
});

test("displays the title of every art piece", () => {
  render(<ArtPieces pieces={pieces} />);

  for (const piece of pieces) {
    expect(
      screen.getByRole("heading", { name: piece.name })
    ).toBeInTheDocument();
  }
});
