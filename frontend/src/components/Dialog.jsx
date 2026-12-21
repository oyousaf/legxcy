import { useEffect, useRef } from "react";
import { LuX } from "react-icons/lu";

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
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="dialog-title"
      className={`m-auto w-[calc(100%-2rem)] ${width} border border-ink-line bg-ink p-0 text-bone shadow-2xl backdrop:bg-ink-deep/75 backdrop:backdrop-blur-sm`}
    >
      <div className="flex items-center justify-between border-b border-ink-line px-6 py-4">
        <h2 id="dialog-title" className="display text-3xl">
          {title}
        </h2>
        <button type="button" onClick={onClose} className="-mr-2 grid size-11 place-items-center text-bone/70 hover:text-volt" aria-label="Close">
          <LuX size={20} />
        </button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </dialog>
  );
}
