import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "p",
  "span",
  "a",
  "strong",
  "em",
  "u",
  "ol",
  "ul",
  "li",
  "blockquote",
  "code",
  "pre",
  "img",
  "h2",
  "h3",
  "h4",
  "h5",
  "br",
];

const allowedSchemes = ["http", "https", "mailto"];

export const sanitizePostContent = (html: string): string =>
  sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
      "*": ["class"],
    },
    allowedIframeHostnames: [],
    allowedSchemes,
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          rel: "noopener noreferrer",
        },
      }),
    },
    parser: {
      lowerCaseTags: false,
    },
  });
