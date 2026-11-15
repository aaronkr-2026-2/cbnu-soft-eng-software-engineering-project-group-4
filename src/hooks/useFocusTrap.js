import { useEffect, useRef } from "react";

/**
 * useFocusTrap
 * Accessible WCAG 2.1 AA focus trap and focus restoration hook for modal dialogs.
 *
 * Requirements satisfied:
 * - 2.1.2 No Keyboard Trap (Level A)
 * - 2.4.3 Focus Order (Level A)
 *
 * @param {import("react").RefObject<HTMLElement>} containerRef - Ref to the modal dialog container
 * @param {boolean} isOpen - Whether the modal is actively visible
 * @param {() => void} [onClose] - Callback when user hits Escape
 */
export function useFocusTrap(containerRef, isOpen, onClose, options = {}) {
  const previousActiveElementRef = useRef(null);
  const initialFocusSelector = options?.initialFocusSelector;

  useEffect(() => {
    if (!isOpen) return;

    // 1. Save previously focused element to restore later
    if (typeof document !== "undefined" && document.activeElement) {
      previousActiveElementRef.current = document.activeElement;
    }

    const container = containerRef.current;
    if (!container) return;

    // 2. Query all focusable elements inside container
    const focusableSelector = [
      'a[href]',
      'button:not([disabled])',
      'textarea:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(", ");

    const getFocusableElements = () => {
      if (!containerRef.current) return [];
      return Array.from(containerRef.current.querySelectorAll(focusableSelector));
    };

    // Initial focus on mount
    const focusables = getFocusableElements();
    if (initialFocusSelector && container) {
      const target = container.querySelector(initialFocusSelector);
      if (target && typeof target.focus === "function") {
        target.focus();
      } else if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    } else if (focusables.length > 0) {
      // Focus first interactive control
      focusables[0].focus();
    } else {
      // Fallback: focus container itself if marked with tabindex
      container.focus();
    }

    // 3. Trap keyboard Tab cycle and handle Escape safely
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (onClose) {
          e.preventDefault();
          e.stopPropagation(); // Prevent bubbling to world / game-level handlers
          onClose();
        }
        return;
      }

      if (e.key !== "Tab") return;

      const elements = getFocusableElements();
      if (elements.length === 0) {
        e.preventDefault();
        return;
      }

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      if (e.shiftKey) {
        // Shift + Tab: if on first element, wrap to last
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab: if on last element, wrap to first
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // 4. On unmount / close: restore focus to trigger element
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (
        previousActiveElementRef.current &&
        typeof previousActiveElementRef.current.focus === "function"
      ) {
        previousActiveElementRef.current.focus();
      }
    };
  }, [isOpen, onClose, containerRef, initialFocusSelector]);
}

