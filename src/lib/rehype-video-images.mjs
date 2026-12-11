/**
 * Rehype plugin: render Markdown images that point at video files as <video>.
 *
 * Decap CMS's Cloudinary media picker inserts every asset with Markdown image
 * syntax (`![](…/video/upload/…webm)`), which would otherwise render as <img>.
 * This runs before Astro's own image transform, which only handles `img`.
 */

const VIDEO_TYPES = {
  webm: "video/webm",
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  ogv: "video/ogg",
};

function videoExtension(src) {
  const path = src.split(/[?#]/)[0];
  const match = /\.([a-z0-9]+)$/i.exec(path);
  return match ? match[1].toLowerCase() : undefined;
}

function isVideoSrc(src) {
  const ext = videoExtension(src);
  if (ext && ext in VIDEO_TYPES) return true;
  return src.includes("res.cloudinary.com/") && src.includes("/video/upload/");
}

function toVideo(img) {
  const { src, alt, title } = img.properties;
  const type = VIDEO_TYPES[videoExtension(src)];

  const properties = {
    controls: true,
    preload: "metadata",
    playsInline: true,
    className: ["mx-auto", "object-contain"],
  };
  if (alt) properties.ariaLabel = alt;
  if (title) properties.title = title;

  return {
    type: "element",
    tagName: "video",
    properties,
    children: [
      {
        type: "element",
        tagName: "source",
        properties: type ? { src, type } : { src },
        children: [],
      },
      { type: "text", value: "Your browser does not support the video tag." },
    ],
  };
}

function walk(node) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    if (
      child.type === "element" &&
      child.tagName === "img" &&
      typeof child.properties?.src === "string" &&
      isVideoSrc(child.properties.src)
    ) {
      return toVideo(child);
    }
    walk(child);
    return child;
  });
}

export default function rehypeVideoImages() {
  return (tree) => walk(tree);
}
