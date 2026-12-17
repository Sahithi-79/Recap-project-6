import { render, screen, within } from "@testing-library/react";

import type { ArtPieceComment } from "../types";
import Comments from "./Comments";

const comments: ArtPieceComment[] = [
  { text: "Lovely colors", date: "2026-12-01T09:30:00.000Z" },
  { text: "The light is amazing", date: "2026-12-02T18:45:00.000Z" },
];

test('displays a section labeled "Comments" with a list of the comments', () => {
  render(<Comments comments={comments} />);

  const section = screen.getByRole("region", { name: "Comments" });
  expect(
    within(section).getByRole("heading", { name: "Comments" })
  ).toBeInTheDocument();
  const list = within(section).getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(comments.length);
});

test('displays "No comments yet." and no list when there are no comments', () => {
  render(<Comments comments={[]} />);

  const section = screen.getByRole("region", { name: "Comments" });
  expect(within(section).getByText("No comments yet.")).toBeInTheDocument();
  expect(within(section).queryByRole("list")).not.toBeInTheDocument();
});

test("displays the text of each comment", () => {
  render(<Comments comments={comments} />);

  const items = screen.getAllByRole("listitem");
  expect(within(items[0]).getByText("Lovely colors")).toBeInTheDocument();
  expect(
    within(items[1]).getByText("The light is amazing")
  ).toBeInTheDocument();
});

test("displays the date and time of each comment", () => {
  render(<Comments comments={comments} />);

  const items = screen.getAllByRole("listitem");
  comments.forEach((comment, index) => {
    const time = within(items[index]).getByText(
      new Date(comment.date).toLocaleString()
    );
    expect(time.tagName).toBe("TIME");
    expect(time).toHaveAttribute("dateTime", comment.date);
  });
});
