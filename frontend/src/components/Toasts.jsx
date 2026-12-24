import { Toaster } from "react-hot-toast";

// Rendered by App, and again inside an open Dialog: a modal's backdrop covers
// everything outside it. index.css hides App's copy while a dialog is open.
export default function Toasts({ className = "" }) {
  return (
    <Toaster
      position="bottom-left"
      containerClassName={className}
      toastOptions={{
        className: "rounded-full! bg-ink! px-5! text-white! font-semibold!",
        success: { iconTheme: { primary: "#25b8a3", secondary: "#00211e" } },
        error: { iconTheme: { primary: "#ff6f3f", secondary: "#00211e" } },
      }}
    />
  );
}
