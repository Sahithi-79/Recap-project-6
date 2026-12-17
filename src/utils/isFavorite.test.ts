import type { ArtPieceInfo } from "../types";
import isFavorite from "./isFavorite";

const artPiecesInfo: ArtPieceInfo[] = [
  { slug: "the-harvesters", isFavorite: true, comments: [] },
  { slug: "wheat-field-with-cypresses", isFavorite: false, comments: [] },
];

test("returns false for a slug without info", () => {
  expect(isFavorite(artPiecesInfo, "the-great-wave")).toBe(false);
});

test("returns true for a favorite slug", () => {
  expect(isFavorite(artPiecesInfo, "the-harvesters")).toBe(true);
});

test("returns false for a slug whose info is not a favorite", () => {
  expect(isFavorite(artPiecesInfo, "wheat-field-with-cypresses")).toBe(false);
});
