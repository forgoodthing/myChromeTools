export function getRestrictedPageWarning(url: string) {
  if (url.startsWith("chrome://") || url.startsWith("edge://")) {
    return "Recording is restricted on this page.";
  }

  return "";
}
