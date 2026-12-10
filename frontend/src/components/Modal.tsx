import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Native <dialog>: focus trapping, Esc-to-close and the backdrop come from the browser. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // A drag that starts inside (e.g. selecting text) and ends on the backdrop also clicks the
  // dialog element, so only close when the press started on the backdrop too.
  const pressedBackdrop = useRef(false);
  // No close() on cleanup: it fires a "close" event, which would immediately unmount the modal
  // under StrictMode's double effect run. Unmounting removes the dialog from the top layer anyway.
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal?.();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onPointerDown={(e) => (pressedBackdrop.current = e.target === ref.current)}
      onClick={(e) => pressedBackdrop.current && e.target === ref.current && onClose()}
      aria-labelledby="modal-title"
      className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-lg border border-outline bg-surface p-0 text-ink shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
        <h2 id="modal-title" className="headline text-2xl">
          {title}
        </h2>
        <button type="button" onClick={onClose} className="-mr-2 rounded-full p-1 text-muted hover:text-ink" aria-label="Close">
          <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </dialog>
  );
}
