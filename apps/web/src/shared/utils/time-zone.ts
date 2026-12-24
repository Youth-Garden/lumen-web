export function getDeviceTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function getBrowserName(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions()
      .timeZone;
  } catch {
    // The server can know a zone that this browser does not.
    return timeZone;
  }
}

/** One zone can have several names, such as Asia/Saigon and Asia/Ho_Chi_Minh. */
export function isSameTimeZone(first: string, second: string): boolean {
  return getBrowserName(first) === getBrowserName(second);
}
