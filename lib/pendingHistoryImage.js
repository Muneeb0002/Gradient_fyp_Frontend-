/** In-memory store for recently selected history source image */
let pendingHistoryImageUri = null;

export function setPendingHistoryImage(uri) {
  pendingHistoryImageUri = uri;
}

export function getPendingHistoryImage() {
  return pendingHistoryImageUri;
}

export function clearPendingHistoryImage() {
  pendingHistoryImageUri = null;
}
