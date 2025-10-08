type TiptapNode = {
  type?: string;
  content?: TiptapNode[];
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const renderMarks = (text: string, marks: TiptapNode["marks"] = []) =>
  marks.reduce((acc, mark) => {
    switch (mark?.type) {
      case "bold":
      case "strong":
        return `<strong>${acc}</strong>`;
      case "italic":
      case "em":
        return `<em>${acc}</em>`;
      case "underline":
        return `<u>${acc}</u>`;
      case "link":
        return `<a href="${escapeHtml(String(mark.attrs?.href ?? "#"))}" target="_blank" rel="noopener noreferrer">${acc}</a>`;
      case "code":
        return `<code>${acc}</code>`;
      default:
        return acc;
    }
  }, escapeHtml(text));

const renderNode = (node: TiptapNode | undefined): string => {
  if (!node) return "";

  if (node.type === "text") {
    return renderMarks(node.text ?? "", node.marks);
  }

  const children = (node.content ?? []).map(renderNode).join("");

  switch (node.type) {
    case "paragraph":
      return `<p>${children || "<br />"}</p>`;
    case "heading":
      return `<h${node.attrs?.level ?? 2}>${children}</h${node.attrs?.level ?? 2}>`;
    case "bulletList":
      return `<ul>${children}</ul>`;
    case "orderedList":
      return `<ol>${children}</ol>`;
    case "listItem":
      return `<li>${children.replace(/<\/?p>/g, "")}</li>`;
    case "blockquote":
      return `<blockquote>${children}</blockquote>`;
    case "horizontalRule":
      return "<hr />";
    default:
      return children;
  }
};

export const renderTiptapToHtml = (doc: TiptapNode | null | undefined) => {
  if (!doc || doc.type !== "doc") return "";
  return (doc.content ?? []).map(renderNode).join("");
};
