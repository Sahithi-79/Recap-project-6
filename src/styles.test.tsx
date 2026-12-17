import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import ArtPieceDetails from "./components/ArtPieceDetails";
import css from "./styles.css?raw";
import type { ArtPieceComment } from "./types";

const comments: ArtPieceComment[] = [
  { text: "Lovely colors", date: "2026-12-01T09:30:00.000Z" },
  { text: "The light is amazing", date: "2026-12-02T18:45:00.000Z" },
];

const colors = ["#3C3A1E", "#C8A84B", "#7B7A4A"];

let styleElement: HTMLStyleElement;

beforeEach(() => {
  styleElement = document.createElement("style");
  styleElement.textContent = css;
  document.head.append(styleElement);
});

afterEach(() => {
  styleElement.remove();
});

function renderDetails() {
  render(
    <MemoryRouter>
      <ArtPieceDetails
        image="https://example.com/the-harvesters.jpg"
        title="The Harvesters"
        artist="Pieter Bruegel the Elder"
        year="1565"
        genre="Genre Painting"
        colors={colors}
        isFavorite={false}
        onToggleFavorite={vi.fn()}
        comments={comments}
        onSubmitComment={vi.fn()}
      />
    </MemoryRouter>
  );
}

function getStyleRules() {
  return [...(styleElement.sheet?.cssRules ?? [])].filter(
    (rule): rule is CSSStyleRule => rule instanceof CSSStyleRule
  );
}

// jsdom leaves `inherit` out of computed styles and caches them across focus
// changes, so read what the matching stylesheet rules declare instead
function getDeclaredValue(element: Element, property: string) {
  const values = getStyleRules()
    .filter((rule) => element.matches(rule.selectorText))
    .map((rule) => rule.style.getPropertyValue(property))
    .filter(Boolean);
  return values[values.length - 1] ?? "";
}

function getCommentsPanel() {
  const panel = screen
    .getByRole("heading", { name: "Comments" })
    .closest<HTMLElement>(".comments-panel");
  if (!panel) {
    throw new Error("The Comments heading is not inside a .comments-panel");
  }
  return panel;
}

test("shows the heading, comments and form in one white rounded container with padding", () => {
  renderDetails();

  const panel = getCommentsPanel();
  expect(within(panel).getByRole("list")).toBeInTheDocument();
  expect(
    within(panel).getByRole("textbox", { name: "Add a comment" })
  ).toBeInTheDocument();
  expect(
    within(panel).getByRole("button", { name: "Submit" })
  ).toBeInTheDocument();

  const style = getComputedStyle(panel);
  expect(style.backgroundColor).toBe("rgb(255, 255, 255)");
  expect(style.borderRadius).toBe("1rem");
  expect(style.padding).toBe("2rem");
});

test('displays the "Comments" heading in bold', () => {
  renderDetails();

  const heading = screen.getByRole("heading", { name: "Comments" });
  expect(["bold", "700"]).toContain(getComputedStyle(heading).fontWeight);
});

test("displays each comment in a light-grey card with rounded corners and padding", () => {
  renderDetails();

  const items = within(getCommentsPanel()).getAllByRole("listitem");
  expect(items).toHaveLength(comments.length);
  items.forEach((item) => {
    const style = getComputedStyle(item);
    expect(style.backgroundColor).toBe("rgb(243, 243, 243)");
    expect(style.borderRadius).toBe("0.75rem");
    expect(style.padding).toBe("1rem 1.25rem");
  });
});

test("shows the comment text first and its date and time below in smaller grey text", () => {
  renderDetails();

  const items = within(getCommentsPanel()).getAllByRole("listitem");
  items.forEach((item, index) => {
    const text = within(item).getByText(comments[index].text);
    const time = within(item).getByText(
      new Date(comments[index].date).toLocaleString()
    );
    expect(text.compareDocumentPosition(time)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    const timeStyle = getComputedStyle(time);
    expect(timeStyle.display).toBe("block");
    expect(timeStyle.fontSize).toBe("0.8rem");
    expect(timeStyle.color).toBe("rgb(102, 102, 102)");
  });
});

test('displays the "Add a comment" label in a semi-bold font', () => {
  renderDetails();

  const label = screen.getByText("Add a comment", { selector: "label" });
  expect(getComputedStyle(label).fontWeight).toBe("600");
});

test("displays a large white text field with a subtle grey border, rounded corners, padding and the app font", () => {
  renderDetails();

  const textField = screen.getByRole("textbox", { name: "Add a comment" });
  const style = getComputedStyle(textField);
  expect(style.backgroundColor).toBe("rgb(255, 255, 255)");
  expect(style.border).toBe("1px solid rgb(204, 204, 204)");
  expect(style.borderRadius).toBe("0.5rem");
  expect(style.padding).toBe("0.75rem 1rem");
  expect(style.minHeight).toBe("8rem");
  expect(style.width).toBe("100%");
  expect(getDeclaredValue(textField, "font")).toBe("inherit");
});

test('displays a black "Submit" button with white text, rounded corners and padding', () => {
  renderDetails();

  const style = getComputedStyle(
    screen.getByRole("button", { name: "Submit" })
  );
  expect(style.backgroundColor).toBe("rgb(17, 17, 17)");
  expect(style.color).toBe("rgb(255, 255, 255)");
  expect(style.borderRadius).toBe("0.5rem");
  expect(style.padding).toBe("0.75rem 1.5rem");
});

test("shows a visible focus outline on the text field and the button when reached with the keyboard", async () => {
  const user = userEvent.setup();
  renderDetails();

  const textField = screen.getByRole("textbox", { name: "Add a comment" });
  const button = screen.getByRole("button", { name: "Submit" });
  expect(getDeclaredValue(textField, "outline")).not.toMatch(/^2px solid/);
  expect(getDeclaredValue(button, "outline")).not.toMatch(/^2px solid/);

  // The favorite button comes first, then the text field, then the submit button.
  await user.tab();
  await user.tab();
  expect(textField).toHaveFocus();
  expect(getDeclaredValue(textField, "outline")).toMatch(/^2px solid/);

  await user.tab();
  expect(button).toHaveFocus();
  expect(getDeclaredValue(button, "outline")).toMatch(/^2px solid/);
  expect(getDeclaredValue(textField, "outline")).not.toMatch(/^2px solid/);
});

function parseColor(value: string): [number, number, number] {
  // The initial value of `color` is CanvasText, which is black in a light theme.
  if (value === "initial") {
    return [0, 0, 0];
  }
  const rgb = /^rgba?\((\d+), (\d+), (\d+)/.exec(value);
  if (rgb) {
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  }
  const hex = /^#([\da-f])([\da-f])([\da-f])$/i.exec(value);
  if (hex) {
    return [
      parseInt(hex[1].repeat(2), 16),
      parseInt(hex[2].repeat(2), 16),
      parseInt(hex[3].repeat(2), 16),
    ];
  }
  throw new Error(`Cannot parse the color "${value}"`);
}

function getEffectiveBackground(element: Element) {
  let current: Element | null = element;
  while (current) {
    const background = getComputedStyle(current).backgroundColor;
    if (background && !/^rgba\(.*, 0\)$/.test(background)) {
      return background;
    }
    current = current.parentElement;
  }
  return "rgb(255, 255, 255)";
}

function getContrastRatio(foreground: string, background: string) {
  const luminance = (color: string) => {
    const [r, g, b] = parseColor(color).map((channel) => {
      const value = channel / 255;
      return value <= 0.03928
        ? value / 12.92
        : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a
  );
  return (lighter + 0.05) / (darker + 0.05);
}

test("keeps all text in the comment section at WCAG AA contrast against its background", () => {
  renderDetails();

  const panel = getCommentsPanel();
  const firstComment = within(panel).getAllByRole("listitem")[0];
  const textElements = [
    within(panel).getByRole("heading", { name: "Comments" }),
    within(firstComment).getByText(comments[0].text),
    within(firstComment).getByText(new Date(comments[0].date).toLocaleString()),
    screen.getByText("Add a comment", { selector: "label" }),
    screen.getByRole("textbox", { name: "Add a comment" }),
    screen.getByRole("button", { name: "Submit" }),
  ];
  textElements.forEach((element) => {
    const ratio = getContrastRatio(
      getComputedStyle(element).color,
      getEffectiveBackground(element)
    );
    expect(ratio, element.textContent ?? "").toBeGreaterThanOrEqual(4.5);
  });

  const placeholderColor =
    getStyleRules().find(
      (rule) => rule.selectorText === ".comment-form textarea::placeholder"
    )?.style.color ?? "";
  expect(placeholderColor).not.toBe("");
  expect(
    getContrastRatio(placeholderColor, "rgb(255, 255, 255)")
  ).toBeGreaterThanOrEqual(4.5);
});

test("uses consistent spacing and typography within the comment section", () => {
  renderDetails();

  const panel = getCommentsPanel();
  const panelStyle = getComputedStyle(panel);
  expect(panelStyle.display).toBe("grid");
  expect(panelStyle.gap).toBe("1.5rem");

  const headingStyle = getComputedStyle(
    within(panel).getByRole("heading", { name: "Comments" })
  );
  expect(headingStyle.marginTop).toBe("0px");
  expect(headingStyle.marginBottom).toBe("1rem");
  expect(headingStyle.fontSize).toBe("1.5rem");

  const listStyle = getComputedStyle(within(panel).getByRole("list"));
  expect(listStyle.margin).toBe("0px");
  expect(listStyle.gap).toBe("0.75rem");

  const textField = within(panel).getByRole("textbox", {
    name: "Add a comment",
  });
  const button = within(panel).getByRole("button", { name: "Submit" });
  expect(button.closest("form")).toHaveStyle({ gap: "0.5rem" });
  expect(getDeclaredValue(textField, "font")).toBe("inherit");
  expect(getDeclaredValue(button, "font")).toBe("inherit");
});

test("displays the color palette as a row of colored circles", () => {
  renderDetails();

  const palette = screen.getByRole("list", { name: "Color palette" });
  expect(getComputedStyle(palette).display).toBe("flex");
  colors.forEach((color) => {
    const style = getComputedStyle(
      within(palette).getByRole("listitem", { name: color })
    );
    expect(style.width).toBe("2.5rem");
    expect(style.height).toBe("2.5rem");
    expect(style.borderRadius).toBe("50%");
  });
});
