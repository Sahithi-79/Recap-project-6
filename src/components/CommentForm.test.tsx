import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import CommentForm from "./CommentForm";

test("displays a form with a text field and a submit button", () => {
  render(<CommentForm onSubmitComment={vi.fn()} />);

  expect(
    screen.getByRole("textbox", { name: "Add a comment" })
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute(
    "type",
    "submit"
  );
});

test("submits the entered comment and clears the text field", async () => {
  const user = userEvent.setup();
  const onSubmitComment = vi.fn();
  render(<CommentForm onSubmitComment={onSubmitComment} />);

  const textField = screen.getByRole("textbox", { name: "Add a comment" });
  await user.type(textField, "Lovely colors");
  await user.click(screen.getByRole("button", { name: "Submit" }));

  expect(onSubmitComment).toHaveBeenCalledTimes(1);
  expect(onSubmitComment).toHaveBeenCalledWith("Lovely colors");
  expect(textField).toHaveValue("");
});

test("does not submit an empty comment", async () => {
  const user = userEvent.setup();
  const onSubmitComment = vi.fn();
  render(<CommentForm onSubmitComment={onSubmitComment} />);

  const textField = screen.getByRole("textbox", { name: "Add a comment" });
  expect(textField).toBeRequired();

  await user.click(screen.getByRole("button", { name: "Submit" }));

  expect(onSubmitComment).not.toHaveBeenCalled();
});

test("does not submit a comment of only spaces", async () => {
  const user = userEvent.setup();
  const onSubmitComment = vi.fn();
  render(<CommentForm onSubmitComment={onSubmitComment} />);

  await user.type(
    screen.getByRole("textbox", { name: "Add a comment" }),
    "   "
  );
  await user.click(screen.getByRole("button", { name: "Submit" }));

  expect(onSubmitComment).not.toHaveBeenCalled();
});

test("submits the comment without surrounding spaces", async () => {
  const user = userEvent.setup();
  const onSubmitComment = vi.fn();
  render(<CommentForm onSubmitComment={onSubmitComment} />);

  await user.type(
    screen.getByRole("textbox", { name: "Add a comment" }),
    "  Nice  "
  );
  await user.click(screen.getByRole("button", { name: "Submit" }));

  expect(onSubmitComment).toHaveBeenCalledWith("Nice");
});

test('displays the placeholder "Write your comment..." in the text field', () => {
  render(<CommentForm onSubmitComment={vi.fn()} />);

  expect(
    screen.getByRole("textbox", { name: "Add a comment" })
  ).toHaveAttribute("placeholder", "Write your comment...");
});
