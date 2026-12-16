import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import Navigation from "./Navigation";

function renderNavigation(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navigation />
    </MemoryRouter>
  );
}

test('displays a navigation link labeled "Spotlight" to /', () => {
  renderNavigation("/");

  expect(screen.getByRole("link", { name: "Spotlight" })).toHaveAttribute(
    "href",
    "/"
  );
});

test('displays a navigation link labeled "Gallery" to /art-pieces', () => {
  renderNavigation("/");

  expect(screen.getByRole("link", { name: "Gallery" })).toHaveAttribute(
    "href",
    "/art-pieces"
  );
});

test("highlights the Spotlight link on the route /", () => {
  renderNavigation("/");

  const spotlightLink = screen.getByRole("link", { name: "Spotlight" });
  const galleryLink = screen.getByRole("link", { name: "Gallery" });
  expect(spotlightLink).toHaveClass("active");
  expect(spotlightLink).toHaveAttribute("aria-current", "page");
  expect(galleryLink).not.toHaveClass("active");
  expect(galleryLink).not.toHaveAttribute("aria-current");
});

test("highlights only the Gallery link on the route /art-pieces", () => {
  renderNavigation("/art-pieces");

  const spotlightLink = screen.getByRole("link", { name: "Spotlight" });
  const galleryLink = screen.getByRole("link", { name: "Gallery" });
  expect(galleryLink).toHaveClass("active");
  expect(galleryLink).toHaveAttribute("aria-current", "page");
  expect(spotlightLink).not.toHaveClass("active");
  expect(spotlightLink).not.toHaveAttribute("aria-current");
});
