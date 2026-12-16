import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import FavoriteButton from "./FavoriteButton";

test("shows a not pressed favorite button for a non-favorite piece and calls onToggleFavorite on click", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();

  render(
    <FavoriteButton isFavorite={false} onToggleFavorite={onToggleFavorite} />
  );

  const button = screen.getByRole("button", { name: "Favorite" });
  expect(button).toHaveAttribute("aria-pressed", "false");

  await user.click(button);

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
});

test("shows a pressed favorite button for a favorite piece and calls onToggleFavorite on click", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();

  render(<FavoriteButton isFavorite onToggleFavorite={onToggleFavorite} />);

  const button = screen.getByRole("button", { name: "Favorite" });
  expect(button).toHaveAttribute("aria-pressed", "true");

  await user.click(button);

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
});
