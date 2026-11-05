export function csvCell(value: unknown) {
  let text = String(value ?? "");
  // Stop spreadsheet programs interpreting untrusted notes/names as formulas.
  if (/^(?:\s*[=+\-@]|[\t\r\n])/.test(text)) text = "'" + text;
  return `"${text.replaceAll('"', '""')}"`;
}
