const INLINE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".svg",
  ".pdf",
  ".txt",
  ".csv",
]);

const normalizeKey = (source = "") => {
  const trimmed = source.trim();

  if (!trimmed) {
    return "";
  }

  try {
    const parsedUrl = new URL(trimmed);
    return decodeURIComponent(parsedUrl.pathname.replace(/^\/+/, ""));
  } catch {
    return trimmed.replace(/^\/+/, "");
  }
};

const getExtension = (source = "") => {
  const key = normalizeKey(source);
  const fileName = key.split("/").pop() || "";
  const match = fileName.toLowerCase().match(/\.[a-z0-9]+$/);
  return match ? match[0] : "";
};

export const resolveFileKey = normalizeKey;

export const getFileViewerMode = (source, resourceType = "") => {
  const extension = getExtension(source);

  if (
    resourceType === "image" ||
    [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"].includes(extension)
  ) {
    return "image";
  }

  if (resourceType === "pdf" || extension === ".pdf") {
    return "pdf";
  }

  if (INLINE_EXTENSIONS.has(extension)) {
    return "inline";
  }

  return "download";
};

export const getPolicyViewerUrl = (
  source,
  title = "Policy Document",
  resourceType = ""
) => {
  const key = resolveFileKey(source);

  return `/policy-viewer?key=${encodeURIComponent(key)}&title=${encodeURIComponent(
    title
  )}&type=${encodeURIComponent(resourceType)}`;
};

export const getEmbeddedPdfUrl = (url) => {
  const separator = url.includes("#") ? "&" : "#";
  return `${url}${separator}toolbar=0&navpanes=0&scrollbar=1&view=FitH`;
};
