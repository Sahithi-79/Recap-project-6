import { render, screen, within } from "@testing-library/react";

import ColorPalette from "./ColorPalette";

const colors = ["#37412E", "#8D7332", "#838665", "#718F98", "#9DA59E"];

test('displays a list named "Color palette" with every color, in order', () => {
  render(<ColorPalette colors={colors} />);

  expect(
    screen.getByRole("heading", { name: "Color palette" })
  ).toBeInTheDocument();
  const list = screen.getByRole("list", { name: "Color palette" });
  const items = within(list).getAllByRole("listitem");
  expect(items.map((item) => item.getAttribute("aria-label"))).toEqual(colors);
  colors.forEach((color) => {
    expect(within(list).getByRole("listitem", { name: color })).toHaveAttribute(
      "title",
      color
    );
  });
});

test("shows each color as the background of its list item", () => {
  render(<ColorPalette colors={colors} />);

  colors.forEach((color) => {
    expect(screen.getByRole("listitem", { name: color })).toHaveStyle({
      backgroundColor: color,
    });
  });
});
