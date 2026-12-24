"use client";

import { Dialog } from "./dialog";

export function ConfirmDialog({
  title,
  detail,
  action,
  busy,
  onConfirm,
  onClose,
}: {
  title: string;
  detail: string;
  action: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog label={title} onClose={onClose}>
      <div className="p-5">
        <h2 className="text-xl">{title}</h2>
        <p className="mt-2 text-sm text-muted">{detail}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={onConfirm} disabled={busy}>
            {busy ? "Working…" : action}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
