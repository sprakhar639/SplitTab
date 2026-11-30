import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

function ChevronIcon({ open }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={`size-4 shrink-0 transition-transform duration-200 ${
        open ? "rotate-180" : ""
      }`}
      fill="none"
    >
      <path
        d="m5 7.5 5 5 5-5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none">
      <path
        d="m4 10 4 4 8-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function GlassSelect({
  id,
  value,
  onChange,
  options = [],
  placeholder,
  ariaLabel,
  className = "",
  disabled = false,
  invalid = false,
}) {
  const generatedId = useId();
  const listId = `${id || generatedId}-options`;

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const optionRefs = useRef([]);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState(null);

  const selectedIndex = options.findIndex(
    (option) => String(option.value) === String(value),
  );

  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;

    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    const gap = 8;
    const edgePadding = 8;

    const availableBelow = viewportHeight - rect.bottom - gap - edgePadding;
    const availableAbove = rect.top - gap - edgePadding;

    const menuHeight = menuRef.current?.offsetHeight || 256;

    const openAbove =
      availableBelow < Math.min(menuHeight, 180) &&
      availableAbove > availableBelow;

    const maxHeight = Math.max(
      100,
      Math.min(256, openAbove ? availableAbove : availableBelow),
    );

    const width = Math.min(rect.width, viewportWidth - edgePadding * 2);

    const left = Math.max(
      edgePadding,
      Math.min(rect.left, viewportWidth - width - edgePadding),
    );

    setPosition({
      left,
      width,
      maxHeight,
      top: openAbove ? undefined : rect.bottom + gap,
      bottom: openAbove ? viewportHeight - rect.top + gap : undefined,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;

    updatePosition();

    const animationFrame = requestAnimationFrame(updatePosition);

    function handleScroll() {
      updatePosition();
    }

    function handleResize() {
      updatePosition();
    }

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      const clickedTrigger = rootRef.current?.contains(event.target);
      const clickedMenu = menuRef.current?.contains(event.target);

      if (!clickedTrigger && !clickedMenu) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && options.length > 0) {
      optionRefs.current[activeIndex]?.scrollIntoView?.({
        block: "nearest",
      });
    }
  }, [open, activeIndex, options.length]);

  function openMenu(index = selectedIndex >= 0 ? selectedIndex : 0) {
    if (disabled || options.length === 0) return;

    setActiveIndex(Math.max(0, Math.min(index, options.length - 1)));
    setOpen(true);
  }

  function choose(option) {
    if (option.disabled) return;

    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (!open) {
        openMenu();
      } else {
        setActiveIndex((index) => Math.min(index + 1, options.length - 1));
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        openMenu(options.length - 1);
      } else {
        setActiveIndex((index) => Math.max(index - 1, 0));
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (!open) {
        openMenu();
      } else if (options[activeIndex]) {
        choose(options[activeIndex]);
      }
    } else if (event.key === "Home" && open) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End" && open) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    }
  }

  const menu =
    open && position
      ? createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel || placeholder || "Options"}
            style={{
              position: "fixed",
              left: position.left,
              width: position.width,
              top: position.top,
              bottom: position.bottom,
              maxHeight: position.maxHeight,
              zIndex: 99999,
            }}
            className="overflow-y-auto rounded-2xl border border-white/90 bg-white/90 p-1.5 shadow-[0_18px_50px_rgba(6,37,30,0.20),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl"
          >
            {options.map((option, index) => {
              const isSelected = String(option.value) === String(value);

              const isActive = index === activeIndex;

              return (
                <button
                  key={`${String(option.value)}-${index}`}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={option.disabled}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(option)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
                    isSelected
                      ? "bg-deep text-white shadow-sm"
                      : isActive
                        ? "bg-mint/30 text-deep"
                        : "text-ink hover:bg-mint/20"
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <span className="truncate">{option.label}</span>

                  {isSelected && <CheckIcon />}
                </button>
              );
            })}
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border ${
          invalid ? "border-danger/70" : "border-white/90"
        } bg-white/65 px-3.5 py-2.5 text-left text-sm text-ink shadow-[0_4px_16px_rgba(6,37,30,0.055),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl outline-none transition-all duration-200 hover:border-mint/90 hover:bg-white/85 focus-visible:border-success/60 focus-visible:ring-4 focus-visible:ring-mint/25 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        <span className={`min-w-0 truncate ${selected ? "" : "text-mute"}`}>
          {selected?.label ?? placeholder ?? "Select an option"}
        </span>

        <ChevronIcon open={open} />
      </button>

      {menu}
    </div>
  );
}
