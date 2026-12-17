import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";

import type { ArtPiece, ArtPieceInfo } from "../types";
import ArtPieceDetailsPage from "./ArtPieceDetailsPage";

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
];

const artPiecesInfo: ArtPieceInfo[] = [
  {
    slug: "the-harvesters",
    isFavorite: true,
    comments: [{ text: "Lovely colors", date: "2026-12-01T09:30:00.000Z" }],
  },
  {
    slug: "wheat-field-with-cypresses",
    isFavorite: false,
    comments: [{ text: "So much movement", date: "2026-12-02T18:45:00.000Z" }],
  },
];

function renderDetailsPage(
  slug: string,
  onToggleFavorite = vi.fn(),
  onAddComment = vi.fn()
) {
  render(
    <MemoryRouter initialEntries={[`/art-pieces/${slug}`]}>
      <Routes>
        <Route
          path="/art-pieces/:slug"
          element={
            <ArtPieceDetailsPage
              pieces={pieces}
              artPiecesInfo={artPiecesInfo}
              onToggleFavorite={onToggleFavorite}
              onAddComment={onAddComment}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

test("displays the details and colors of the art piece in the URL", () => {
  renderDetailsPage("the-harvesters");

  expect(
    screen.getByRole("heading", { level: 1, name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(screen.getByText(/1565/)).toBeInTheDocument();
  expect(screen.getByText(/Genre Painting/)).toBeInTheDocument();
  const palette = screen.getByRole("list", { name: "Color palette" });
  expect(
    within(palette)
      .getAllByRole("listitem")
      .map((item) => item.getAttribute("aria-label"))
  ).toEqual(pieces[1].colors);
  expect(
    screen.queryByRole("heading", { name: "Wheat Field with Cypresses" })
  ).not.toBeInTheDocument();
});

test("displays the favorite state and comments of this art piece only", () => {
  renderDetailsPage("the-harvesters");

  expect(screen.getByRole("button", { name: "Favorite" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  const comments = screen.getByRole("region", { name: "Comments" });
  expect(within(comments).getByText("Lovely colors")).toBeInTheDocument();
  expect(
    within(comments).queryByText("So much movement")
  ).not.toBeInTheDocument();
});

test("calls the favorite and comment handlers with the slug of this art piece", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  const onAddComment = vi.fn();
  renderDetailsPage("the-harvesters", onToggleFavorite, onAddComment);

  await user.click(screen.getByRole("button", { name: "Favorite" }));
  await user.type(
    screen.getByRole("textbox", { name: "Add a comment" }),
    "Golden light"
  );
  await user.click(screen.getByRole("button", { name: "Submit" }));

  expect(onToggleFavorite).toHaveBeenCalledWith("the-harvesters");
  expect(onAddComment).toHaveBeenCalledWith("the-harvesters", "Golden light");
});

test('displays "Art piece not found" for an unknown slug', () => {
  renderDetailsPage("does-not-exist");

  expect(
    screen.getByRole("heading", { name: "Art piece not found" })
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("region", { name: "Comments" })
  ).not.toBeInTheDocument();
});
