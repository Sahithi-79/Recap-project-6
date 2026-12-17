import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import type { ArtPiece, ArtPieceInfo } from "../types";
import ArtPieces from "./ArtPieces";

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

function renderArtPieces(
  artPiecesInfo: ArtPieceInfo[] = [],
  onToggleFavorite = vi.fn(),
  title = "Gallery"
) {
  render(
    <MemoryRouter>
      <ArtPieces
        title={title}
        pieces={pieces}
        artPiecesInfo={artPiecesInfo}
        onToggleFavorite={onToggleFavorite}
      />
    </MemoryRouter>
  );
}

test("displays the given title as heading", () => {
  renderArtPieces([], vi.fn(), "Favorites");

  expect(
    screen.getByRole("heading", { level: 1, name: "Favorites" })
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Gallery" })
  ).not.toBeInTheDocument();
});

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

test("displays a favorite button on every art piece and toggles the clicked piece", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  renderArtPieces([], onToggleFavorite);

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  for (const item of items) {
    expect(
      within(item).getByRole("button", { name: "Favorite" })
    ).toBeInTheDocument();
  }

  await user.click(within(items[1]).getByRole("button", { name: "Favorite" }));

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  expect(onToggleFavorite).toHaveBeenCalledWith("the-harvesters");
});

test("highlights only the favorite art pieces", () => {
  renderArtPieces([{ slug: "the-harvesters", isFavorite: true, comments: [] }]);

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  const [wheatField, harvesters, greatWave] = items;

  expect(within(harvesters).getByRole("article")).toHaveClass("is-favorite");
  expect(
    within(harvesters).getByRole("button", { name: "Favorite" })
  ).toHaveAttribute("aria-pressed", "true");

  for (const item of [wheatField, greatWave]) {
    expect(within(item).getByRole("article")).not.toHaveClass("is-favorite");
    expect(
      within(item).getByRole("button", { name: "Favorite" })
    ).toHaveAttribute("aria-pressed", "false");
  }
});

test("displays the artist of every art piece in its own list item", () => {
  renderArtPieces();

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  pieces.forEach((piece, index) => {
    expect(within(items[index]).getByText(piece.artist)).toBeInTheDocument();
  });
});
