// Presign → PUT bytes straight to object storage (XHR for progress) → complete. Bytes never pass through the API.
import { api } from "@/lib/api/client";

export type Part = { partNumber: number; etag: string };
type Progress = (fraction: number) => void;

function put(url: string, blob: Blob, onProgress?: (loaded: number) => void, signal?: AbortSignal, contentType?: string) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    if (contentType) xhr.setRequestHeader("content-type", contentType);
    xhr.upload.onprogress = (e) => onProgress?.(e.loaded);
    xhr.onload = () => (xhr.status < 300 ? resolve((xhr.getResponseHeader("etag") ?? "").replaceAll('"', "")) : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    signal?.addEventListener("abort", () => xhr.abort());
    xhr.send(blob);
  });
}

/** Single URL → one PUT (no parts); several URLs → multipart, sequential parts of partSize. */
export async function putBytes(file: File, urls: string[], partSize: number, onProgress?: Progress, signal?: AbortSignal): Promise<Part[]> {
  if (urls.length === 1 && (!partSize || file.size <= partSize)) {
    await put(urls[0], file, (l) => onProgress?.(l / file.size), signal, file.type || undefined);
    return [];
  }
  const parts: Part[] = [];
  for (let i = 0; i < urls.length; i++) {
    const start = i * partSize;
    const etag = await put(urls[i], file.slice(start, start + partSize), (l) => onProgress?.((start + l) / file.size), signal);
    parts.push({ partNumber: i + 1, etag });
  }
  onProgress?.(1);
  return parts;
}

export async function sha256(file: File) {
  const buf = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

type Opts = { onProgress?: Progress; signal?: AbortSignal };
const ctype = (f: File) => f.type || "application/octet-stream";

/** Generic files module: POST /files/uploads → PUT → POST /files/:id/complete. */
export async function uploadFile<T = unknown>(file: File, purpose: string, o: Opts = {}) {
  const u = await api.post<{ id: string; mode: "single" | "multipart"; url: string | null; parts: string[]; partSize: number }>("/files/uploads", { purpose, filename: file.name, contentType: ctype(file), size: file.size });
  const parts = await putBytes(file, u.mode === "single" ? [u.url!] : u.parts, u.partSize, o.onProgress, o.signal);
  return api.post<T>(`/files/${u.id}/complete`, u.mode === "multipart" ? { parts } : {});
}

/** ECL run input: always multipart. */
export async function uploadEclInput<T = unknown>(runId: string, kind: string, file: File, o: Opts = {}) {
  const p = await api.post<{ fileId: string; uploadId: string; partSize: number; urls: string[] }>(`/ecl/runs/${runId}/uploads`, { kind, filename: file.name, size: file.size, contentType: ctype(file) });
  // Force the multipart path even for one part: ECL complete always needs parts.
  const parts: Part[] = [];
  for (let i = 0; i < p.urls.length; i++) {
    const start = i * p.partSize;
    parts.push({ partNumber: i + 1, etag: await put(p.urls[i], file.slice(start, start + p.partSize), (l) => o.onProgress?.((start + l) / file.size), o.signal) });
  }
  return api.post<T>(`/ecl/runs/${runId}/uploads/complete`, { fileId: p.fileId, uploadId: p.uploadId, parts });
}

type LeasesUpload = { fileId: string; url?: string; uploadId?: string; partSize?: number; urls?: string[] };
const leasesBody = async (file: File) => ({ name: file.name, size: file.size, contentType: ctype(file), sha256: await sha256(file) });
const leasesPut = async (file: File, u: LeasesUpload, o: Opts) => {
  const parts = u.url ? await putBytes(file, [u.url], 0, o.onProgress, o.signal) : await putBytes(file, u.urls ?? [], u.partSize ?? file.size, o.onProgress, o.signal);
  return { fileId: u.fileId, ...(parts.length && { parts }) };
};

/** Leases import: POST /leases/imports → PUT → POST /leases/imports/:code/complete. Returns the import code. */
export async function uploadLeasesImport(file: File, o: Opts = {}) {
  const c = await api.post<{ id: string; upload: LeasesUpload }>("/leases/imports", await leasesBody(file));
  await api.post(`/leases/imports/${c.id}/complete`, await leasesPut(file, c.upload, o));
  return c.id;
}

/** Lease document: POST /leases/register/:id/documents → PUT → .../documents/complete. */
export async function uploadLeaseDocument<T = unknown>(leaseId: string, file: File, o: Opts = {}) {
  const u = await api.post<LeasesUpload>(`/leases/register/${leaseId}/documents`, await leasesBody(file));
  return api.post<T>(`/leases/register/${leaseId}/documents/complete`, await leasesPut(file, u, o));
}

/** Lease intake: POST /leases/intake (all files) → PUT each → POST /leases/intake/:code/complete. Returns the batch code. */
export async function uploadLeasesIntake(kind: "sheet" | "documents", files: File[], onProgress?: (i: number, f: number) => void, signal?: AbortSignal) {
  const c = await api.post<{ code: string; uploads: (LeasesUpload & { name: string })[] }>("/leases/intake", { kind, files: await Promise.all(files.map(leasesBody)) });
  const done = [];
  // Sequential keeps 200 scans from saturating the connection; per-file progress shows it moving.
  for (let i = 0; i < files.length; i++) done.push(await leasesPut(files[i], c.uploads[i], { onProgress: (f) => onProgress?.(i, f), signal }));
  await api.post(`/leases/intake/${c.code}/complete`, { files: done.map((d, i) => ({ ...d, uploadId: c.uploads[i].uploadId })) });
  return c.code;
}
