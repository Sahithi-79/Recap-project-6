import { render, screen } from "@testing-library/react";

import Spotlight from "./Spotlight";

const piece = {
  image: "https://example.com/wheat-field.jpg",
  title: "Wheat Field with Cypresses",
  artist: "Vincent van Gogh",
};

function renderSpotlight() {
  render(
    <Spotlight image={piece.image} title={piece.title} artist={piece.artist} />
  );
}

test("displays the image of the spotlight art piece", () => {
  renderSpotlight();

  const image = screen.getByRole("img", {
    name: "Wheat Field with Cypresses by Vincent van Gogh",
  });
  expect(image).toHaveAttribute("src", piece.image);
});

test("displays the artist's name of the spotlight art piece", () => {
  renderSpotlight();

  expect(screen.getByText("Vincent van Gogh")).toBeInTheDocument();
});
