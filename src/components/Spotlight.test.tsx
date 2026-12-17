import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import Spotlight from "./Spotlight";

const piece = {
  image: "https://example.com/wheat-field.jpg",
  title: "Wheat Field with Cypresses",
  artist: "Vincent van Gogh",
};

function renderSpotlight(isFavorite = false, onToggleFavorite = vi.fn()) {
  render(
    <Spotlight
      image={piece.image}
      title={piece.title}
      artist={piece.artist}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    />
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

test("displays a favorite button that toggles the favorite status", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  renderSpotlight(false, onToggleFavorite);

  await user.click(screen.getByRole("button", { name: "Favorite" }));

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
});

test("highlights a favorite spotlight art piece", () => {
  renderSpotlight(true);

  expect(screen.getByRole("article")).toHaveClass("is-favorite");
  expect(screen.getByRole("button", { name: "Favorite" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test('displays the heading "Spotlight"', () => {
  renderSpotlight();

  expect(
    screen.getByRole("heading", { level: 1, name: "Spotlight" })
  ).toBeInTheDocument();
});

test("does not highlight a non-favorite spotlight art piece", () => {
  renderSpotlight(false);

  expect(screen.getByRole("article")).not.toHaveClass("is-favorite");
  expect(screen.getByRole("button", { name: "Favorite" })).toHaveAttribute(
    "aria-pressed",
    "false"
  );
});
