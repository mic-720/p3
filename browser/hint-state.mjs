export function isHintResponseCurrent(requestVersion, currentVersion) {
  return requestVersion === currentVersion;
}
