/**
 * True when the app runs inside an iframe (the demo studio panes).
 * Embedded panes show only their main content: no site or staff header,
 * footer, page header, demo banner or floating judge tour button.
 */
export const isEmbedded: boolean = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();
