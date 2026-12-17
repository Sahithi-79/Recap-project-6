import type { ArtPieceInfo } from "../types";
import {
  ART_PIECES_INFO_KEY,
  loadArtPiecesInfo,
  saveArtPiecesInfo,
} from "./artPiecesInfoStorage";

const artPiecesInfo: ArtPieceInfo[] = [
  {
    slug: "the-harvesters",
    isFavorite: true,
    comments: [{ text: "Lovely colors", date: "2026-12-01T09:30:00.000Z" }],
  },
  { slug: "wheat-field-with-cypresses", isFavorite: false, comments: [] },
];

test('saves the art pieces info as JSON under "art-pieces-info"', () => {
  saveArtPiecesInfo(artPiecesInfo);

  expect(localStorage.getItem(ART_PIECES_INFO_KEY)).toBe(
    JSON.stringify(artPiecesInfo)
  );
});

test("loads the saved art pieces info unchanged", () => {
  saveArtPiecesInfo(artPiecesInfo);

  expect(loadArtPiecesInfo()).toEqual(artPiecesInfo);
});

test("loads an empty list when nothing is saved", () => {
  expect(loadArtPiecesInfo()).toEqual([]);
});

test.each([
  ["invalid JSON", "not json"],
  ["a value that is not a list", JSON.stringify({ slug: "the-harvesters" })],
])("loads an empty list when the saved value is %s", (_description, value) => {
  localStorage.setItem(ART_PIECES_INFO_KEY, value);

  expect(loadArtPiecesInfo()).toEqual([]);
});
