import type { ArtPiece } from "../types";
import getRandomArtPiece from "./getRandomArtPiece";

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
    slug: "water-lilies",
    artist: "Claude Monet",
    name: "Water Lilies",
    imageSource: "https://example.com/water-lilies.jpg",
    year: "1906",
    genre: "Impressionism",
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

test("returns the first art piece when Math.random returns 0", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);

  expect(getRandomArtPiece(pieces)).toBe(pieces[0]);
});

test("returns the last art piece when Math.random returns 0.999", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.999);

  expect(getRandomArtPiece(pieces)).toBe(pieces[2]);
});

test("returns the art piece at index Math.floor(random * length)", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.5);

  expect(getRandomArtPiece(pieces)).toBe(pieces[1]);
});
