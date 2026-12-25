import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import api from "./api/axios.api.js";

export const PAST_PAPER_SUBJECT_PRESETS = [
  "Biology",
  "History",
  "Geography",
  "Economics",
  "Math",
  "Physics",
  "Chemistry",
  "Islamiat",
];

export const PAST_PAPER_SESSION_PRESETS = ["May June", "Oct Nov"];

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

const MIME_BY_EXTENSION = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const EXTENSION_BY_MIME = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function getFileExtension(filename) {
  const clean = String(filename ?? "").trim().toLowerCase();
  const dotIndex = clean.lastIndexOf(".");
  if (dotIndex === -1) return "";
  return clean.slice(dotIndex);
}

function inferMimeType(contentType, filename) {
  const cleanType = String(contentType ?? "").trim().toLowerCase();
  if (cleanType) return cleanType.split(";")[0].trim();
  const ext = getFileExtension(filename);
  return MIME_BY_EXTENSION[ext] || "application/octet-stream";
}

function sanitizeFileName(rawName, paperId, contentType) {
  const base = String(rawName ?? "")
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");

  const fallbackExt = EXTENSION_BY_MIME[String(contentType ?? "").toLowerCase()] || ".pdf";
  const existingExt = getFileExtension(base);
  const nameWithExt = base
    ? existingExt
      ? base
      : `${base}${fallbackExt}`
    : `past-paper${fallbackExt}`;

  const safeId = String(paperId ?? "file").replace(/[^a-zA-Z0-9_-]+/g, "");
  return `${safeId}-${nameWithExt}`;
}

function mapDownloadErrorMessage(err) {
  const rawMessage = String(err?.message ?? "");

  if (/\b400\b/.test(rawMessage)) return "Invalid paper ID.";
  if (/\b401\b/.test(rawMessage)) {
    return "Your session has expired. Please sign in again.";
  }
  if (/\b403\b/.test(rawMessage)) return "Student access is required.";
  if (/\b404\b/.test(rawMessage)) return "Past paper not found.";
  if (err?.code === "ECONNABORTED" || /timeout/i.test(rawMessage)) {
    return "Download timed out. Please try again.";
  }
  if (rawMessage.trim()) return rawMessage.trim();
  return "Failed to load past paper.";
}

/**
 * Normalize a single uploaded past paper record from GET /papers/uploads.
 */
export function normalizePastPaper(raw) {
  if (!raw || typeof raw !== "object") return null;

  const filename = String(raw.filename ?? "").trim();
  const contentType = inferMimeType(raw.contentType, filename);
  const ext = getFileExtension(filename);
  const isPdf = contentType.includes("pdf") || ext === ".pdf";
  const isImage =
    contentType.startsWith("image/") || IMAGE_EXTENSIONS.includes(ext);

  const rawYear = Number(raw.year);
  const year = Number.isInteger(rawYear) && rawYear >= 1900 ? rawYear : null;
  const rawSize = Number(raw.size ?? raw.length ?? 0);
  const size = Number.isFinite(rawSize) && rawSize > 0 ? rawSize : 0;

  return {
    _id: String(raw._id ?? ""),
    filename,
    contentType,
    size,
    uploadedAt: raw.uploadedAt ?? raw.uploadDate ?? null,
    subject: String(raw.subject ?? "").trim(),
    year,
    session: String(raw.session ?? "").trim(),
    title: String(raw.title ?? "").trim(),
    paperCode: String(raw.paperCode ?? "").trim(),
    fileUrl: String(raw.fileUrl ?? "").trim(),
    isPdf,
    isImage,
  };
}

/**
 * Fetch paginated uploaded past papers for the authenticated student.
 * Strictly sends only allowed non-empty query parameters.
 */
export const fetchPastPapers = async ({
  subject,
  year,
  session,
  page = 1,
  limit = 20,
} = {}) => {
  const currentYear = new Date().getFullYear();
  const safePage = Number.parseInt(String(page), 10);
  const safeLimit = Number.parseInt(String(limit), 10);

  const params = {
    page: Number.isInteger(safePage) && safePage >= 1 ? safePage : 1,
    limit:
      Number.isInteger(safeLimit) && safeLimit >= 1
        ? Math.min(100, safeLimit)
        : 20,
  };

  const cleanSubject = typeof subject === "string" ? subject.trim() : "";
  if (cleanSubject) params.subject = cleanSubject;

  const cleanSession = typeof session === "string" ? session.trim() : "";
  if (cleanSession) params.session = cleanSession;

  if (year !== undefined && year !== null && String(year).trim() !== "") {
    const parsedYear = Number.parseInt(String(year).trim(), 10);
    if (
      Number.isInteger(parsedYear) &&
      parsedYear >= 1900 &&
      parsedYear <= currentYear
    ) {
      params.year = parsedYear;
    }
  }

  const response = await api.get("/papers/uploads", {
    params,
    timeout: 30000,
  });

  const payload = response.data ?? {};
  const list = Array.isArray(payload.data)
    ? payload.data.map(normalizePastPaper).filter(Boolean)
    : [];

  return {
    success: Boolean(payload.success ?? true),
    total: Number(payload.total ?? list.length),
    page: Number(payload.page ?? params.page),
    limit: Number(payload.limit ?? params.limit),
    data: list,
  };
};

/**
 * Build the absolute URL for a past paper file without duplicating /api.
 */
export function buildPastPaperFileUrl(paper) {
  const baseUrl = String(api.defaults.baseURL ?? "").replace(/\/+$/, "");
  const rawFileUrl = String(paper?.fileUrl ?? "").trim();

  if (rawFileUrl.startsWith("http://") || rawFileUrl.startsWith("https://")) {
    return rawFileUrl;
  }

  if (rawFileUrl.startsWith("/api/") && baseUrl.endsWith("/api")) {
    const origin = baseUrl.slice(0, -4);
    return `${origin}${rawFileUrl}`;
  }

  if (rawFileUrl.startsWith("/")) {
    return `${baseUrl}${rawFileUrl}`;
  }

  return `${baseUrl}/papers/uploads/${encodeURIComponent(String(paper?._id ?? ""))}/file`;
}

/**
 * Download an authenticated past paper file stream to local cache (or blob URL on web).
 */
export async function downloadPastPaperFile(paper, { onProgress } = {}) {
  if (!paper?._id) {
    throw new Error("Invalid paper ID.");
  }

  const token = await AsyncStorage.getItem("token");
  if (!token) {
    throw new Error("Please sign in to view past papers.");
  }

  const contentType = inferMimeType(paper.contentType, paper.filename);
  const ext = getFileExtension(paper.filename);
  const isPdf = Boolean(paper.isPdf || contentType.includes("pdf") || ext === ".pdf");
  const isImage = Boolean(
    paper.isImage || contentType.startsWith("image/") || IMAGE_EXTENSIONS.includes(ext)
  );
  const fileName = sanitizeFileName(paper.filename || paper.title, paper._id, contentType);

  if (Platform.OS === "web") {
    try {
      const response = await api.get(
        `/papers/uploads/${encodeURIComponent(String(paper._id))}/file`,
        {
          responseType: "blob",
          timeout: 60000,
        }
      );
      const blobUrl = URL.createObjectURL(response.data);
      return {
        uri: blobUrl,
        file: null,
        contentType: response.headers?.["content-type"] || contentType,
        filename: paper.filename || fileName,
        isPdf,
        isImage,
        isBlobUrl: true,
      };
    } catch (err) {
      throw new Error(mapDownloadErrorMessage(err));
    }
  }

  const { Directory, File, Paths } = await import("expo-file-system");
  const url = buildPastPaperFileUrl(paper);

  const cacheDir = new Directory(Paths.cache, "past-papers");
  if (!cacheDir.exists) {
    cacheDir.create({ intermediates: true, idempotent: true });
  }

  const destination = new File(cacheDir, fileName);

  try {
    const downloaded = await File.downloadFileAsync(url, destination, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      idempotent: true,
      onProgress,
    });

    return {
      uri: downloaded.uri,
      file: downloaded,
      contentType,
      filename: paper.filename || fileName,
      isPdf,
      isImage,
      isBlobUrl: false,
    };
  } catch (err) {
    throw new Error(mapDownloadErrorMessage(err));
  }
}

/**
 * Open a downloaded past paper using the platform's native viewer (no extra packages).
 */
export async function openPastPaperPreview(downloaded, paper) {
  if (!downloaded?.uri) {
    throw new Error("Could not locate the downloaded file.");
  }

  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && typeof window.open === "function") {
      window.open(downloaded.uri, "_blank", "noopener,noreferrer");
      return;
    }
    throw new Error("Preview is not supported in this browser.");
  }

  if (!downloaded.file) {
    throw new Error("Downloaded file could not be opened.");
  }

  const mimeType = inferMimeType(
    downloaded.contentType || paper?.contentType,
    downloaded.filename || paper?.filename
  );

  const canPreview = await downloaded.file.canPreview({ mimeType });
  if (!canPreview) {
    throw new Error(
      "No compatible viewer app was found on this device to open this file."
    );
  }

  await downloaded.file.preview({
    mimeType,
    title: paper?.title || paper?.filename || "Past Paper",
  });
}
