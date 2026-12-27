import api from "./api/axios.api.js";

export const OCR_MODES = [
  { value: "auto", label: "Auto" },
  { value: "handwriting", label: "Handwriting" },
  { value: "printed", label: "Printed" },
  { value: "math", label: "Math" },
];

export const MAX_OCR_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

const VALID_MODES = new Set(OCR_MODES.map((m) => m.value));

function normalizeBlock(raw) {
  if (!raw || typeof raw !== "object") return null;
  const conf = Number(raw.confidence ?? 0);
  return {
    text: String(raw.text ?? ""),
    confidence: Number.isFinite(conf) ? conf : 0,
    bbox: Array.isArray(raw.bbox) ? raw.bbox : [],
  };
}

/**
 * Normalize an OCR extraction response payload from the backend.
 */
export function normalizeOcrResult(raw) {
  if (!raw || typeof raw !== "object") return null;

  const confidence = Number(raw.confidence ?? 0);
  const processingTimeMs = Number(raw.processing_time_ms ?? 0);

  return {
    raw_text: String(raw.raw_text ?? ""),
    confidence: Number.isFinite(confidence) ? confidence : 0,
    blocks: Array.isArray(raw.blocks)
      ? raw.blocks.map(normalizeBlock).filter(Boolean)
      : [],
    language_detected: String(raw.language_detected ?? ""),
    processing_time_ms: Number.isFinite(processingTimeMs) ? processingTimeMs : 0,
  };
}

/**
 * Extract text from a handwritten, printed, or math answer image via OCR.
 */
export const extractTextFromImage = async ({
  imageUri,
  fileName,
  mimeType,
  file,
  fileSize,
  mode = "auto",
} = {}) => {
  if (!imageUri && !file) {
    throw new Error("Please select an image to extract text from.");
  }

  if (typeof fileSize === "number" && fileSize > MAX_OCR_IMAGE_BYTES) {
    throw new Error(
      "Image exceeds the 10 MB limit. Please select a smaller image."
    );
  }

  const normalizedMode =
    typeof mode === "string" ? mode.trim().toLowerCase() : "auto";
  const safeMode = VALID_MODES.has(normalizedMode) ? normalizedMode : "auto";

  const formData = new FormData();

  if (file) {
    formData.append("image", file);
  } else {
    formData.append("image", {
      uri: imageUri,
      name: fileName || "ocr-answer.jpg",
      type: mimeType || "image/jpeg",
    });
  }

  formData.append("mode", safeMode);

  const response = await api.post("/ocr/extract", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    transformRequest: (data) => data,
    timeout: 120000,
  });

  const payload = response.data?.data ?? response.data;
  return normalizeOcrResult(payload);
};
