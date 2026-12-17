import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router";
import { SWRConfig } from "swr";

import App from "./App";
import type { ArtPiece, ArtPieceInfo } from "./types";
import { ART_PIECES_INFO_KEY } from "./utils/artPiecesInfoStorage";

const API_URL = "https://example-apis.vercel.app/api/art";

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

function stubFetch(response: Promise<Partial<Response>>) {
  const fetchMock = vi.fn(() => response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function stubFetchSuccess() {
  return stubFetch(Promise.resolve({ ok: true, json: async () => pieces }));
}

function renderApp(path: string) {
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </SWRConfig>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("displays the list of all art pieces on the route /art-pieces", async () => {
  stubFetchSuccess();

  renderApp("/art-pieces");

  const list = await screen.findByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(pieces.length);
  expect(
    screen.getByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();
});

test("does not display the gallery list on the route /", async () => {
  stubFetchSuccess();

  renderApp("/");

  await waitFor(() =>
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument()
  );
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("displays a loading message while the art pieces are loading", () => {
  stubFetch(new Promise(() => {}));

  renderApp("/art-pieces");

  expect(screen.getByText(/loading/i)).toBeInTheDocument();
});

test("displays an error message when the art pieces cannot be loaded", async () => {
  stubFetch(Promise.resolve({ ok: false, status: 500 }));

  renderApp("/art-pieces");

  expect(await screen.findByText(/failed to load/i)).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("displays the spotlight on the route /", async () => {
  stubFetchSuccess();

  renderApp("/");

  expect(
    await screen.findByRole("heading", { name: "Spotlight" })
  ).toBeInTheDocument();
});

test("does not display the spotlight on the route /art-pieces", async () => {
  stubFetchSuccess();

  renderApp("/art-pieces");

  await screen.findByRole("list");
  expect(
    screen.queryByRole("heading", { name: "Spotlight" })
  ).not.toBeInTheDocument();
});

test("displays the image and artist of the randomly selected art piece on the route /", async () => {
  stubFetchSuccess();
  vi.spyOn(Math, "random").mockReturnValue(0.999);

  renderApp("/");

  const image = await screen.findByRole("img", {
    name: "The Harvesters by Pieter Bruegel the Elder",
  });
  expect(image).toHaveAttribute("src", pieces[1].imageSource);
  expect(screen.getByText("Pieter Bruegel the Elder")).toBeInTheDocument();
  expect(screen.queryByText("Vincent van Gogh")).not.toBeInTheDocument();
});

function TestNavigation() {
  const navigate = useNavigate();
  return (
    <>
      <button type="button" onClick={() => navigate("/art-pieces")}>
        Go to gallery
      </button>
      <button type="button" onClick={() => navigate("/")}>
        Go to spotlight
      </button>
    </>
  );
}

test("keeps the same spotlight art piece for the whole session", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();
  const randomMock = vi.spyOn(Math, "random").mockReturnValue(0);
  const appWithNavigation = () => (
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <MemoryRouter initialEntries={["/"]}>
        <TestNavigation />
        <App />
      </MemoryRouter>
    </SWRConfig>
  );

  const { rerender } = render(appWithNavigation());

  const spotlightName = "Wheat Field with Cypresses by Vincent van Gogh";
  expect(
    await screen.findByRole("img", { name: spotlightName })
  ).toBeInTheDocument();

  // A new random pick from now on would select the other art piece.
  randomMock.mockReturnValue(0.999);

  rerender(appWithNavigation());
  expect(screen.getByRole("img", { name: spotlightName })).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Go to gallery" }));
  expect(await screen.findByRole("list")).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Spotlight" })
  ).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Go to spotlight" }));
  expect(
    await screen.findByRole("img", { name: spotlightName })
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("img", {
      name: "The Harvesters by Pieter Bruegel the Elder",
    })
  ).not.toBeInTheDocument();
});

test.each(["/", "/art-pieces", "/does-not-exist"])(
  "displays the navigation once with both links on the route %s",
  async (path) => {
    stubFetchSuccess();

    renderApp(path);

    await waitFor(() =>
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument()
    );
    const navigations = screen.getAllByRole("navigation");
    expect(navigations).toHaveLength(1);
    expect(
      within(navigations[0]).getByRole("link", { name: "Spotlight" })
    ).toBeInTheDocument();
    expect(
      within(navigations[0]).getByRole("link", { name: "Gallery" })
    ).toBeInTheDocument();
  }
);

test.each(["/", "/art-pieces", "/favorites", "/does-not-exist"])(
  'displays the "Favorites" link in the navigation on the route %s',
  async (path) => {
    stubFetchSuccess();

    renderApp(path);

    await waitFor(() =>
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument()
    );
    const navigations = screen.getAllByRole("navigation");
    expect(navigations).toHaveLength(1);
    expect(
      within(navigations[0]).getByRole("link", { name: "Favorites" })
    ).toHaveAttribute("href", "/favorites");
  }
);

test('shows the Favorites page when clicking the "Favorites" link', async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces");

  await screen.findByRole("heading", { name: "Gallery" });
  await user.click(screen.getByRole("link", { name: "Favorites" }));

  expect(
    await screen.findByRole("heading", { name: "Favorites" })
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Gallery" })
  ).not.toBeInTheDocument();
});

test('does not display "Page not found" on the route /favorites', async () => {
  stubFetchSuccess();

  renderApp("/favorites");

  expect(
    await screen.findByRole("heading", { name: "Favorites" })
  ).toBeInTheDocument();
  expect(screen.queryByText("Page not found")).not.toBeInTheDocument();
});

test("lists a piece marked in the gallery on the Favorites page and removes it when unmarked", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces");

  const galleryItems = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  await user.click(
    within(galleryItems[1]).getByRole("button", { name: "Favorite" })
  );
  await user.click(screen.getByRole("link", { name: "Favorites" }));

  await screen.findByRole("heading", { name: "Favorites" });
  const favoriteItems = within(screen.getByRole("list")).getAllByRole(
    "listitem"
  );
  expect(favoriteItems).toHaveLength(1);
  expect(
    within(favoriteItems[0]).getByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();

  await user.click(
    within(favoriteItems[0]).getByRole("button", { name: "Favorite" })
  );

  expect(screen.getByText("No favorites yet.")).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test('shows the Spotlight page when clicking the "Spotlight" link', async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces");

  await screen.findByRole("heading", { name: "Gallery" });
  await user.click(screen.getByRole("link", { name: "Spotlight" }));

  expect(
    await screen.findByRole("heading", { name: "Spotlight" })
  ).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test('shows the Gallery page when clicking the "Gallery" link', async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/");

  await screen.findByRole("heading", { name: "Spotlight" });
  await user.click(screen.getByRole("link", { name: "Gallery" }));

  expect(
    await screen.findByRole("heading", { name: "Gallery" })
  ).toBeInTheDocument();
  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(pieces.length);
});

test("highlights the link of the current page after navigating", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/");

  await screen.findByRole("heading", { name: "Spotlight" });
  await user.click(screen.getByRole("link", { name: "Gallery" }));
  await screen.findByRole("heading", { name: "Gallery" });

  expect(screen.getByRole("link", { name: "Gallery" })).toHaveClass("active");
  expect(screen.getByRole("link", { name: "Spotlight" })).not.toHaveClass(
    "active"
  );
});

test('displays "Page not found" on an unknown route', async () => {
  stubFetchSuccess();

  renderApp("/does-not-exist");

  expect(await screen.findByText("Page not found")).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Spotlight" })
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Gallery" })
  ).not.toBeInTheDocument();
});

test.each(["/", "/art-pieces"])(
  'does not display "Page not found" on the route %s',
  async (path) => {
    stubFetchSuccess();

    renderApp(path);

    await waitFor(() =>
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument()
    );
    expect(screen.queryByText("Page not found")).not.toBeInTheDocument();
  }
);

test("fetches the art pieces once from the API", async () => {
  const fetchMock = stubFetchSuccess();

  renderApp("/art-pieces");

  await screen.findByRole("list");
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock).toHaveBeenCalledWith(API_URL);
});

test("displays the details of an art piece on the route /art-pieces/:slug", async () => {
  stubFetchSuccess();

  renderApp("/art-pieces/the-harvesters");

  expect(
    await screen.findByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(screen.getByText(/1565/)).toBeInTheDocument();
  expect(screen.getByText(/Genre Painting/)).toBeInTheDocument();
  expect(
    screen.queryByRole("heading", { name: "Wheat Field with Cypresses" })
  ).not.toBeInTheDocument();
  expect(screen.getAllByRole("list")).toEqual([
    screen.getByRole("list", { name: "Color palette" }),
  ]);
});

test("shows the details page when clicking an art piece in the gallery", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces");

  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  await user.click(within(items[1]).getByRole("link"));

  expect(
    await screen.findByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(screen.getByText(/1565/)).toBeInTheDocument();
  expect(screen.getByText(/Genre Painting/)).toBeInTheDocument();
  expect(screen.getAllByRole("list")).toEqual([
    screen.getByRole("list", { name: "Color palette" }),
  ]);
});

test('shows the gallery when clicking "Back to gallery" on the details page', async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces/the-harvesters");

  await screen.findByRole("heading", { name: "The Harvesters" });
  await user.click(screen.getByRole("link", { name: /back to gallery/i }));

  expect(
    await screen.findByRole("heading", { name: "Gallery" })
  ).toBeInTheDocument();
  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(pieces.length);
});

test('displays "Art piece not found" for an unknown slug', async () => {
  stubFetchSuccess();

  renderApp("/art-pieces/does-not-exist");

  expect(await screen.findByText("Art piece not found")).toBeInTheDocument();
  expect(screen.queryByText("Page not found")).not.toBeInTheDocument();
  expect(screen.getByRole("navigation")).toBeInTheDocument();
});

test("marks an art piece as favorite in the gallery and removes it again", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces");

  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  const firstButton = within(items[0]).getByRole("button", {
    name: "Favorite",
  });
  const secondButton = within(items[1]).getByRole("button", {
    name: "Favorite",
  });
  expect(secondButton).toHaveAttribute("aria-pressed", "false");

  await user.click(secondButton);

  expect(secondButton).toHaveAttribute("aria-pressed", "true");
  expect(firstButton).toHaveAttribute("aria-pressed", "false");

  await user.click(secondButton);

  expect(secondButton).toHaveAttribute("aria-pressed", "false");
});

test("keeps the favorite status when opening the details page from the gallery", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces");

  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  await user.click(within(items[1]).getByRole("button", { name: "Favorite" }));
  await user.click(within(items[1]).getByRole("link"));

  await screen.findByRole("heading", { name: "The Harvesters" });
  expect(screen.getByRole("button", { name: "Favorite" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("marks the spotlight art piece as favorite and keeps it in the gallery", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();
  vi.spyOn(Math, "random").mockReturnValue(0.999);

  renderApp("/");

  await screen.findByRole("img", {
    name: "The Harvesters by Pieter Bruegel the Elder",
  });
  const spotlightButton = screen.getByRole("button", { name: "Favorite" });

  await user.click(spotlightButton);

  expect(spotlightButton).toHaveAttribute("aria-pressed", "true");

  await user.click(screen.getByRole("link", { name: "Gallery" }));

  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  expect(
    within(items[1]).getByRole("button", { name: "Favorite" })
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    within(items[0]).getByRole("button", { name: "Favorite" })
  ).toHaveAttribute("aria-pressed", "false");
});

type User = ReturnType<typeof userEvent.setup>;

async function addComment(user: User, text: string) {
  await user.type(
    await screen.findByRole("textbox", { name: "Add a comment" }),
    text
  );
  await user.click(screen.getByRole("button", { name: "Submit" }));
}

async function openFromGallery(user: User, name: string) {
  await user.click(screen.getByRole("link", { name: /back to gallery/i }));
  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  const item = items.find((listItem) =>
    within(listItem).queryByRole("heading", { name })
  );
  if (!item) throw new Error(`No gallery item named ${name}`);
  await user.click(within(item).getByRole("link"));
  await screen.findByRole("heading", { level: 1, name });
}

test("adds a submitted comment to this art piece only", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces/the-harvesters");

  await addComment(user, "Lovely colors");

  const comments = screen.getByRole("region", { name: "Comments" });
  const items = within(comments).getAllByRole("listitem");
  expect(items).toHaveLength(1);
  expect(within(items[0]).getByText("Lovely colors")).toBeInTheDocument();
  const time = items[0].querySelector("time");
  expect(time).toHaveAttribute(
    "dateTime",
    expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
  );

  await openFromGallery(user, "Wheat Field with Cypresses");
  expect(screen.getByText("No comments yet.")).toBeInTheDocument();
  expect(screen.queryByText("Lovely colors")).not.toBeInTheDocument();

  await openFromGallery(user, "The Harvesters");
  expect(screen.getByText("Lovely colors")).toBeInTheDocument();
});

test("keeps comments and favorite status of an art piece together", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces/the-harvesters");

  await user.click(await screen.findByRole("button", { name: "Favorite" }));
  await addComment(user, "First comment");
  await addComment(user, "Second comment");

  const favoriteButton = screen.getByRole("button", { name: "Favorite" });
  expect(favoriteButton).toHaveAttribute("aria-pressed", "true");

  await user.click(favoriteButton);

  expect(favoriteButton).toHaveAttribute("aria-pressed", "false");
  const items = within(
    screen.getByRole("region", { name: "Comments" })
  ).getAllByRole("listitem");
  expect(items.map((item) => item.querySelector("p")?.textContent)).toEqual([
    "First comment",
    "Second comment",
  ]);
});

test("displays the color palette of the art piece on its details page", async () => {
  stubFetchSuccess();

  renderApp("/art-pieces/the-harvesters");

  const palette = await screen.findByRole("list", { name: "Color palette" });
  expect(
    within(palette)
      .getAllByRole("listitem")
      .map((item) => item.getAttribute("aria-label"))
  ).toEqual(pieces[1].colors);
  expect(
    within(palette).queryByRole("listitem", { name: pieces[0].colors[0] })
  ).not.toBeInTheDocument();
});

test("keeps favorites and comments after a reload", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await user.click(await screen.findByRole("button", { name: "Favorite" }));
  await addComment(user, "Lovely colors");

  // A reload: the app starts again from scratch.
  cleanup();
  renderApp("/art-pieces/the-harvesters");

  expect(
    await screen.findByRole("button", { name: "Favorite" })
  ).toHaveAttribute("aria-pressed", "true");
  const comments = screen.getByRole("region", { name: "Comments" });
  expect(within(comments).getByText("Lovely colors")).toBeInTheDocument();
});

test("starts with the favorites saved in the local storage", async () => {
  localStorage.setItem(
    ART_PIECES_INFO_KEY,
    JSON.stringify([{ slug: "the-harvesters", isFavorite: true, comments: [] }])
  );
  stubFetchSuccess();

  renderApp("/favorites");

  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  expect(items).toHaveLength(1);
  expect(
    within(items[0]).getByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();
});

test("works without any data in the local storage", async () => {
  const user = userEvent.setup();
  stubFetchSuccess();

  renderApp("/art-pieces");

  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  expect(items).toHaveLength(pieces.length);
  screen
    .getAllByRole("button", { name: "Favorite" })
    .forEach((button) =>
      expect(button).toHaveAttribute("aria-pressed", "false")
    );

  await user.click(screen.getByRole("link", { name: "Favorites" }));
  expect(await screen.findByText("No favorites yet.")).toBeInTheDocument();
});

test("works with unreadable data in the local storage and replaces it on the next change", async () => {
  const user = userEvent.setup();
  localStorage.setItem(ART_PIECES_INFO_KEY, "not json");
  stubFetchSuccess();

  renderApp("/art-pieces");

  const items = within(await screen.findByRole("list")).getAllByRole(
    "listitem"
  );
  expect(items).toHaveLength(pieces.length);

  await user.click(within(items[1]).getByRole("button", { name: "Favorite" }));

  expect(JSON.parse(String(localStorage.getItem(ART_PIECES_INFO_KEY)))).toEqual(
    [{ slug: "the-harvesters", isFavorite: true, comments: [] }]
  );
});

test("adding a comment to one art piece leaves the saved info of the others unchanged", async () => {
  const user = userEvent.setup();
  const harvestersInfo = {
    slug: "the-harvesters",
    isFavorite: true,
    comments: [{ text: "Golden light", date: "2026-12-01T09:30:00.000Z" }],
  };
  localStorage.setItem(
    ART_PIECES_INFO_KEY,
    JSON.stringify([
      harvestersInfo,
      { slug: "wheat-field-with-cypresses", isFavorite: false, comments: [] },
    ])
  );
  stubFetchSuccess();

  renderApp("/art-pieces/wheat-field-with-cypresses");
  await addComment(user, "So much movement");

  const saved: ArtPieceInfo[] = JSON.parse(
    String(localStorage.getItem(ART_PIECES_INFO_KEY))
  );
  expect(saved[0]).toEqual(harvestersInfo);
  expect(saved[1].comments.map((comment) => comment.text)).toEqual([
    "So much movement",
  ]);

  await openFromGallery(user, "The Harvesters");
  expect(screen.getByRole("button", { name: "Favorite" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  const comments = screen.getByRole("region", { name: "Comments" });
  expect(within(comments).getByText("Golden light")).toBeInTheDocument();
  expect(
    within(comments).queryByText("So much movement")
  ).not.toBeInTheDocument();
});
