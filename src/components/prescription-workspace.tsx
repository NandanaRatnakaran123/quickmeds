"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { uploadPrescription } from "@/actions/prescriptions";
import type { FormState } from "@/actions/types";
import { MAX_UPLOAD_BYTES } from "@/lib/file-type";
import { FormMessage } from "./form-message";
import { PdfPages } from "./pdf-pages";
import { StatusBadge } from "./status-badge";

export type UploadedPrescription = {
  id: string;
  uploadedAt: string;
  mimeType: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewerNote: string | null;
};

const ACCEPT = "image/jpeg,image/png,application/pdf";

const STATUS_TEXT = {
  PENDING: "Waiting for a pharmacist to review this file.",
  APPROVED: "A pharmacist has approved this prescription.",
  REJECTED: "This prescription was rejected. Please upload a new one.",
};

const kindOf = (mimeType: string) => (mimeType === "application/pdf" ? "PDF" : "Image");

function Preview({ src, mimeType }: { src: string; mimeType: string }) {
  if (mimeType === "application/pdf") {
    // Keyed so switching files starts a fresh preview.
    return <PdfPages key={src} src={src} />;
  }
  return (
    // Plain img: the source is a private file or a local preview.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Prescription preview" className="h-auto w-full rounded-lg bg-slate-100" />
  );
}

export function PrescriptionWorkspace({ prescriptions }: { prescriptions: UploadedPrescription[] }) {
  const [chosen, setChosen] = useState<{ file: File; url: string } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  const [dragging, setDragging] = useState(false);

  const [state, upload, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await uploadPrescription(previous, data);
    if (result.success) {
      setChosen(null);
      // Falls back to the newest file, which is the one just uploaded.
      setSelectedId(null);
    }
    return result;
  }, {});

  const previewUrl = chosen?.url;
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function choose(file: File | undefined) {
    if (!file) return;
    // Checked here for quick feedback; the server validates the file again.
    if (!ACCEPT.split(",").includes(file.type)) return setProblem("Choose a JPG, PNG or PDF file.");
    if (file.size > MAX_UPLOAD_BYTES) return setProblem("File must be 5 MB or smaller.");
    setProblem("");
    setChosen({ file, url: URL.createObjectURL(file) });
  }

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    choose(event.target.files?.[0]);
    // Lets the same file be picked again after it is removed.
    event.target.value = "";
  }

  function submit() {
    if (!chosen) return;
    const data = new FormData();
    data.set("file", chosen.file);
    startTransition(() => upload(data));
  }

  const selected = prescriptions.find((p) => p.id === selectedId) ?? prescriptions[0];
  const selectedSrc = selected && `/api/prescriptions/${selected.id}/file`;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <section className="card space-y-4">
          <h2 className="font-semibold">Upload a prescription</h2>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              choose(e.dataTransfer.files[0]);
            }}
            className={`rounded-xl border-2 border-dashed p-6 text-center ${dragging ? "border-teal-600 bg-teal-50" : "border-slate-300"}`}
          >
            <p className="font-medium">Drag and drop your file here</p>
            <p className="mb-4 text-sm text-slate-500">JPG, PNG or PDF, up to 5 MB</p>
            <div className="flex flex-wrap justify-center gap-3">
              <label className="btn focus-within:ring-2 focus-within:ring-teal-400">
                Choose file
                <input type="file" name="file" accept={ACCEPT} onChange={pick} className="sr-only" />
              </label>
              <label className="btn-secondary focus-within:ring-2 focus-within:ring-teal-400">
                Take photo
                {/* Opens the camera on phones; a file picker elsewhere. */}
                <input type="file" name="camera" accept="image/jpeg,image/png" capture="environment" onChange={pick} className="sr-only" />
              </label>
            </div>
          </div>
          {chosen && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-100 p-3 text-sm">
              <span className="mr-auto break-all">
                {chosen.file.name} ({Math.max(1, Math.round(chosen.file.size / 1024))} KB)
              </span>
              <button type="button" className="btn-secondary" onClick={() => setChosen(null)} disabled={pending}>
                Remove
              </button>
              <button type="button" className="btn" onClick={submit} disabled={pending}>
                {pending ? "Uploading..." : "Upload"}
              </button>
            </div>
          )}
          <FormMessage state={problem ? { error: problem } : chosen ? { error: state.error } : state} />
        </section>

        <section className="card">
          <h2 className="mb-3 font-semibold">Uploaded files ({prescriptions.length})</h2>
          {prescriptions.length === 0 && <p className="text-sm text-slate-500">Nothing uploaded yet.</p>}
          <ul className="max-h-96 space-y-2 overflow-y-auto">
            {prescriptions.map((p) => {
              const active = !chosen && p.id === selected?.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setChosen(null);
                      setProblem("");
                      setSelectedId(p.id);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-lg border p-3 text-left text-sm ${active ? "border-teal-600 bg-teal-50" : "border-slate-200 hover:bg-slate-50"}`}
                  >
                    <span className="badge">{kindOf(p.mimeType)}</span>
                    <span className="mr-auto">{p.uploadedAt}</span>
                    <StatusBadge status={p.status} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section aria-label="File review" className="card space-y-3">
        <h2 className="font-semibold">Review</h2>
        {chosen ? (
          <>
            <p className="text-sm text-amber-800">Not uploaded yet. Check that the text is clear, then press Upload.</p>
            <Preview src={chosen.url} mimeType={chosen.file.type} />
          </>
        ) : selected ? (
          <>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="mr-auto">Uploaded {selected.uploadedAt}</span>
              <StatusBadge status={selected.status} />
              <a href={selectedSrc} target="_blank" className="link">Open full size</a>
            </div>
            <p className="text-sm text-slate-600">{STATUS_TEXT[selected.status]}</p>
            {selected.reviewerNote && (
              <p className="rounded-lg bg-slate-100 p-3 text-sm">
                <span className="font-medium">Pharmacist note: </span>
                {selected.reviewerNote}
              </p>
            )}
            <Preview key={selected.id} src={selectedSrc} mimeType={selected.mimeType} />
          </>
        ) : (
          <p className="rounded-lg bg-slate-100 p-10 text-center text-sm text-slate-500">Choose a file to preview it here.</p>
        )}
      </section>
    </div>
  );
}
