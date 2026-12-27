/** Splits a heading into words that cut in one by one. Reads as plain text: one string, no duplicates; the brackets are only drawn. */
export function BigText({ children }: { children: string }) {
  const words = children.split(" ");
  return words.map((word, i) => (
    <span key={i}>
      <span className={`word${i === 0 ? " open" : ""}${i === words.length - 1 ? " close" : ""}`} style={{ "--i": i } as React.CSSProperties}>
        {word}
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
}
