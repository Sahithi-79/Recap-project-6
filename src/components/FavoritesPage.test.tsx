import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import type { ArtPiece, ArtPieceInfo } from "../types";
import FavoritesPage from "./FavoritesPage";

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
    slug: "the-great-wave",
    artist: "Katsushika Hokusai",
    name: "The Great Wave off Kanagawa",
    imageSource: "https://example.com/the-great-wave.jpg",
    year: "1831",
    genre: "Ukiyo-e",
    colors: ["#1F3446", "#D9D3C1", "#6D8A9C", "#2E5A78", "#B7AE95"],
  },
];

const favoritesInfo: ArtPieceInfo[] = [
  { slug: "wheat-field-with-cypresses", isFavorite: true, comments: [] },
  { slug: "the-harvesters", isFavorite: false, comments: [] },
  { slug: "the-great-wave", isFavorite: true, comments: [] },
];

const favoritePieces = [pieces[0], pieces[2]];

function renderFavoritesPage(
  artPiecesInfo: ArtPieceInfo[] = favoritesInfo,
  onToggleFavorite = vi.fn()
) {
  render(
    <MemoryRouter>
      <FavoritesPage
        pieces={pieces}
        artPiecesInfo={artPiecesInfo}
        onToggleFavorite={onToggleFavorite}
      />
    </MemoryRouter>
  );
}

test("displays only the favorite art pieces in a list", () => {
  renderFavoritesPage();

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(
    favoritePieces.length
  );
  expect(
    screen.queryByRole("heading", { name: "The Harvesters" })
  ).not.toBeInTheDocument();
});

test("displays the image, title and artist of each favorite art piece", () => {
  renderFavoritesPage();

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  favoritePieces.forEach((piece, index) => {
    const item = items[index];
    expect(
      within(item).getByRole("img", {
        name: `${piece.name} by ${piece.artist}`,
      })
    ).toHaveAttribute("src", piece.imageSource);
    expect(
      within(item).getByRole("heading", { name: piece.name })
    ).toBeInTheDocument();
    expect(within(item).getByText(piece.artist)).toBeInTheDocument();
  });
});

test("displays an active favorite button on each art piece that toggles it", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  renderFavoritesPage(favoritesInfo, onToggleFavorite);

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  for (const item of items) {
    expect(
      within(item).getByRole("button", { name: "Favorite" })
    ).toHaveAttribute("aria-pressed", "true");
  }

  await user.click(within(items[1]).getByRole("button", { name: "Favorite" }));

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  expect(onToggleFavorite).toHaveBeenCalledWith("the-great-wave");
});

test.each([
  ["no art piece info", []],
  [
    "only non-favorite info",
    [{ slug: "the-harvesters", isFavorite: false, comments: [] }],
  ],
])(
  'displays "No favorites yet." and no list with %s',
  (_description, artPiecesInfo: ArtPieceInfo[]) => {
    renderFavoritesPage(artPiecesInfo);

    expect(
      screen.getByRole("heading", { level: 1, name: "Favorites" })
    ).toBeInTheDocument();
    expect(screen.getByText("No favorites yet.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  }
);
