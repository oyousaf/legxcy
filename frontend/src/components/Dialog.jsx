import { useEffect, useRef } from "react";
import { LuX } from "react-icons/lu";
import Toasts from "./Toasts";

// Native modal <dialog>: focus trap, Escape and inert background for free.
export default function Dialog({ title, onClose, children, width = "max-w-lg" }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      // Ignores the late close event from a StrictMode remount, when it's open again.
      onClose={(e) => !e.currentTarget.open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="dialog-title"
      className={`m-auto w-[calc(100%-2rem)] ${width} rounded-2xl bg-white p-0 text-ink backdrop:bg-ink/70`}
    >
      <div className="flex items-center justify-between px-6 pt-5">
        <h2 id="dialog-title" className="display text-3xl sm:text-4xl">
          {title}
        </h2>
        <button type="button" onClick={onClose} className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-ink hover:text-white" aria-label="Close">
          <LuX size={20} />
        </button>
      </div>
      <div className="px-6 py-5">{children}</div>
      <Toasts />
    </dialog>
  );
}
