/**
 * Builds a Cloudinary delivery URL with automatic format/quality (`f_auto,q_auto`)
 * and optional responsive width (`w_<width>,c_limit`).
 */
export function buildCloudinaryUrl(
  url: string,
  options?: { width?: number },
): string {
  if (!url) return url;

  const marker = "/image/upload/";
  const markerIndex = url.indexOf(marker);
  if (markerIndex === -1) {
    return url;
  }

  const transforms = ["f_auto", "q_auto"];
  if (options?.width && options.width > 0) {
    transforms.push(`w_${Math.round(options.width)}`, "c_limit");
  }

  const prefix = url.slice(0, markerIndex + marker.length);
  const rest = url.slice(markerIndex + marker.length);

  // Avoid duplicating transforms if already prefixed with f_auto
  if (rest.startsWith("f_auto")) {
    return url;
  }

  return `${prefix}${transforms.join(",")}/${rest}`;
}
