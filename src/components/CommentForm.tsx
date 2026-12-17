import { useId, useState, type FormEvent } from "react";

type CommentFormProps = {
  onSubmitComment: (text: string) => void;
};

export default function CommentForm({ onSubmitComment }: CommentFormProps) {
  const fieldId = useId();
  const [text, setText] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) {
      return;
    }
    onSubmitComment(trimmedText);
    setText("");
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <label htmlFor={fieldId}>Add a comment</label>
      <textarea
        id={fieldId}
        name="comment"
        placeholder="Write your comment..."
        required
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Submit</button>
    </form>
  );
}
