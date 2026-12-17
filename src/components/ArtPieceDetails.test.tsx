import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import type { ArtPieceComment } from "../types";
import ArtPieceDetails from "./ArtPieceDetails";

const piece = {
  image: "https://example.com/the-harvesters.jpg",
  title: "The Harvesters",
  artist: "Pieter Bruegel the Elder",
  year: "1565",
  genre: "Genre Painting",
  colors: ["#3C3A1E", "#C8A84B", "#7B7A4A"],
};

function renderDetails(
  isFavorite = false,
  onToggleFavorite = vi.fn(),
  comments: ArtPieceComment[] = []
) {
  render(
    <MemoryRouter>
      <ArtPieceDetails
        image={piece.image}
        title={piece.title}
        artist={piece.artist}
        year={piece.year}
        genre={piece.genre}
        colors={piece.colors}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        comments={comments}
        onSubmitComment={vi.fn()}
      />
    </MemoryRouter>
  );
}

test("displays the image of the art piece", () => {
  renderDetails();

  const image = screen.getByRole("img", {
    name: "The Harvesters by Pieter Bruegel the Elder",
  });
  expect(image).toHaveAttribute("src", piece.image);
});

test("displays the title of the art piece", () => {
  renderDetails();

  expect(
    screen.getByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();
});

test("displays the artist of the art piece", () => {
  renderDetails();

  expect(screen.getByText("Pieter Bruegel the Elder")).toBeInTheDocument();
});

test("displays the year of the art piece", () => {
  renderDetails();

  expect(screen.getByText(/1565/)).toBeInTheDocument();
});

test("displays the genre of the art piece", () => {
  renderDetails();

  expect(screen.getByText(/Genre Painting/)).toBeInTheDocument();
});

test("displays a back link to the gallery", () => {
  renderDetails();

  expect(
    screen.getByRole("link", { name: /back to gallery/i })
  ).toHaveAttribute("href", "/art-pieces");
});

test("displays a favorite button that toggles the favorite status", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  renderDetails(false, onToggleFavorite);

  await user.click(screen.getByRole("button", { name: "Favorite" }));

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
});

test("highlights a favorite art piece", () => {
  renderDetails(true);

  expect(screen.getByRole("article")).toHaveClass("is-favorite");
  expect(screen.getByRole("button", { name: "Favorite" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("does not highlight a non-favorite art piece", () => {
  renderDetails(false);

  expect(screen.getByRole("article")).not.toHaveClass("is-favorite");
});

test('displays a "Comments" section with the comments of the art piece', () => {
  renderDetails(false, vi.fn(), [
    { text: "Lovely colors", date: "2026-12-01T09:30:00.000Z" },
  ]);

  const section = screen.getByRole("region", { name: "Comments" });
  expect(within(section).getAllByRole("listitem")).toHaveLength(1);
});

test("displays the comment form", () => {
  renderDetails();

  expect(
    screen.getByRole("textbox", { name: "Add a comment" })
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Submit" })).toBeInTheDocument();
});

test('displays the "Color palette" list with all colors of the art piece', () => {
  renderDetails();

  const palette = screen.getByRole("list", { name: "Color palette" });
  expect(
    within(palette)
      .getAllByRole("listitem")
      .map((item) => item.getAttribute("aria-label"))
  ).toEqual(piece.colors);
});
