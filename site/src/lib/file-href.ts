/**
 * A site path that names a file rather than a page: the Markdown and JSON twins, llms.txt, the schemas. These are
 * resource routes prerendered to files, so the client router has no page for them ("Page not found"); the browser
 * must load them itself.
 */
export function isFileHref(href: string): boolean {
  const path = href.split(/[?#]/, 1)[0] ?? "";
  return /\.(?:md|json|txt|xml)$/.test(path);
}
