"use client";

import { useEffect, useRef, useState } from "react";

type Position = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

export default function PlayerNameHistory({ names }: { names: string[] }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  function openPanel() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const width = Math.min(288, window.innerWidth - 32);
    const left = Math.min(
      Math.max(rect.left, 16),
      window.innerWidth - width - 16
    );
    const top = rect.bottom + 8;

    setPosition({
      top,
      left,
      width,
      maxHeight: Math.max(120, Math.min(320, window.innerHeight - top - 16))
    });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function onResize() {
      setOpen(false);
    }

    function onScroll(event: Event) {
      if (panelRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Ver nombres anteriores"
        title="Ver nombres anteriores"
        onClick={() => (open ? setOpen(false) : openPanel())}
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
      >
        <svg
          viewBox="0 0 10 6"
          aria-hidden="true"
          fill="currentColor"
          className={`h-2 w-2 transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M0 0h10L5 6z" />
        </svg>
      </button>
      {open && position && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Nombres anteriores"
          className="fixed z-50 overflow-y-auto rounded-lg border border-neutral-200 bg-white p-4 shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
          style={position}
        >
          <div className="text-sm text-neutral-500 dark:text-neutral-400">
            Este jugador también ha usado los siguientes nombres:
          </div>
          <ul className="mt-3 flex flex-col gap-y-1.5">
            {names.map(name => (
              <li key={name} className="wrap-break-word text-sm">
                {name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
