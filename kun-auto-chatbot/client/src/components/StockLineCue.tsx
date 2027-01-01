/** Desktop hover/focus LINE bubble. Message and URL are rendered with the card. */

export function StockLineCue({ href, message }: { href: string; message: string }) {
  return (
    <a
      className="stock-line-cue"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-line-message={message}
      onClick={(event) => event.stopPropagation()}
    >
      <span className="stock-line-cue-bubble">{message}</span>
      <span className="stock-line-cue-caption">按一下，就用 LINE 問這台</span>
    </a>
  );
}
