const UNSAFE_PATTERN = /[<>:"/\\|?*\x00-\x1f]/g;

export function sanitizeFilename(filename: string): string {
  const withoutPathTraversal = filename.replace(/\.\./g, "").replace(/[/\\]/g, "");
  let safe = withoutPathTraversal.replace(UNSAFE_PATTERN, "_");
  safe = safe.replace(/\s+/g, "_");
  if (safe.length > 200) {
    const ext = safe.split(".").pop() || "";
    const base = safe.slice(0, 200 - ext.length - 1);
    safe = base + "." + ext;
  }
  if (safe.length === 0 || safe === ".") {
    return "untitled";
  }
  return safe;
}

export interface StoragePathParams {
  companyId: string;
  entityType: "customer" | "project" | "quote" | "lead" | "general";
  entityId: string;
  documentId: string;
  safeFilename: string;
}

export function buildStoragePath(params: StoragePathParams): string {
  const { companyId, entityType, entityId, documentId, safeFilename } = params;
  return `company/${companyId}/${entityType}/${entityId}/${documentId}--${safeFilename}`;
}

export function parseStoragePath(
  path: string
): { companyId: string; entityType: string; entityId: string; documentId: string; filename: string } | null {
  const parts = path.split("/");
  if (parts.length < 5) return null;
  if (parts[0] !== "company") return null;

  const companyId = parts[1];
  const entityType = parts[2];
  const entityId = parts[3];
  const lastPart = parts[4];
  const separatorIndex = lastPart.indexOf("--");
  if (separatorIndex === -1) return null;

  const documentId = lastPart.slice(0, separatorIndex);
  const filename = lastPart.slice(separatorIndex + 2);

  return { companyId, entityType, entityId, documentId, filename };
}

export function assertSafeStoragePath(path: string): void {
  if (path.includes("..")) {
    throw new Error("Path traversal detected in storage path");
  }
  if (path.startsWith("/")) {
    throw new Error("Storage path must not be absolute");
  }
  if (/[<>|?*\x00-\x1f]/.test(path)) {
    throw new Error("Storage path contains unsafe characters");
  }
  const parts = path.split("/");
  if (parts[0] !== "company") {
    throw new Error("Storage path must start with 'company'");
  }
  if (parts.length < 5) {
    throw new Error("Storage path must have at least 5 parts");
  }
}
