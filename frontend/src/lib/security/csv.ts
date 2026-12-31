const FORMULA_PREFIX_PATTERN = /^(?:[\s\t]*[=+\-@|%]|\t)/;

/**
 * Neutralizes CSV/Spreadsheet formula injection (DDE/Excel/Sheets) and flattens
 * embedded line breaks so untrusted strings cannot break out into new CSV rows.
 */
export function escapeCsvCell(raw: string): string {
  const flattened = raw.replace(/\r\n|\r|\n/g, ' ');
  const safe = FORMULA_PREFIX_PATTERN.test(flattened) ? `'${flattened}` : flattened;
  return `"${safe.replace(/"/g, '""')}"`;
}

