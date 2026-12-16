import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import ArtPieceDetails from "./ArtPieceDetails";

const piece = {
  image: "https://example.com/the-harvesters.jpg",
  title: "The Harvesters",
  artist: "Pieter Bruegel the Elder",
  year: "1565",
  genre: "Genre Painting",
};

function renderDetails() {
  render(
    <MemoryRouter>
      <ArtPieceDetails
        image={piece.image}
        title={piece.title}
        artist={piece.artist}
        year={piece.year}
        genre={piece.genre}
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
