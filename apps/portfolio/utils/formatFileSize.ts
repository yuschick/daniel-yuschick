/** Bytes in a decimal kilobyte and megabyte. */
const KILOBYTE = 1_000;
const MEGABYTE = 1_000_000;

/** The largest size this formats: no download on the site is a gigabyte. */
const LIMIT = 1_000_000_000;

export interface FormatFileSizeOptions {
  /** The file's length in bytes. */
  bytes: number;
}

/**
 * Writes a download's size for its label, in decimal units (about D13):
 * whole kilobytes while that's below 1,000, otherwise megabytes to one
 * decimal place.
 *
 * @returns The size, such as `64 KB` or `5.3 MB`.
 * @throws RangeError below 1,000 bytes or from 1,000,000,000.
 */
export function formatFileSize({ bytes }: FormatFileSizeOptions): string {
  if (bytes < KILOBYTE || bytes >= LIMIT) {
    throw new RangeError(`No download is ${String(bytes)} bytes.`);
  }

  const kilobytes = Math.round(bytes / KILOBYTE);

  if (kilobytes < KILOBYTE) {
    return `${String(kilobytes)} KB`;
  }

  return `${(bytes / MEGABYTE).toFixed(1)} MB`;
}
