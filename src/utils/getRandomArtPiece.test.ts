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
    colors: ["#37412E", "#8D7332", "#838665", "#718F98", "#9DA59E"],
  },
  {
    slug: "the-harvesters",
    artist: "Pieter Bruegel the Elder",
    name: "The Harvesters",
    imageSource: "https://example.com/the-harvesters.jpg",
    year: "1565",
    genre: "Genre Painting",
    colors: ["#3C3A1E", "#C8A84B", "#7B7A4A", "#A39A6B", "#5E6B73"],
  },
  {
    slug: "water-lilies",
    artist: "Claude Monet",
    name: "Water Lilies",
    imageSource: "https://example.com/water-lilies.jpg",
    year: "1906",
    genre: "Impressionism",
    colors: ["#4F6B5A", "#8FA6B8", "#C9B9C7", "#2F4A3B", "#A3B58C"],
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
