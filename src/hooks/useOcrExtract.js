import { useMutation } from "@tanstack/react-query";
import { extractTextFromImage } from "../ocr.api.js";

/**
 * Extract text from an uploaded image using the backend OCR endpoint.
 */
export function useOcrExtract() {
  return useMutation({
    mutationFn: extractTextFromImage,
    onError: () => {
      /* Handled in screen — avoid Expo red error overlay */
    },
  });
}
