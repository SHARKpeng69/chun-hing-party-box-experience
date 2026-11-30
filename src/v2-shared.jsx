import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const cutouts = new Set(["closed", "reveal", "food", "support", "grill", "exploded", "beef", "squid", "chicken", "cheese-sausage", "meatball", "dry-kit"]);
export const img = (id) => "/media/" + (cutouts.has(id) ? "cutouts/" : "") + id + ".webp";
export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
export function Heading({ kicker, title, sub }) {
  return (
    <header className="v2-heading">
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </header>
  );
}
export function Mark() {
  return (
    <span className="v2-mark" aria-label="四圓識別">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
export function Picture({ id, alt, className = "", loading = "lazy" }) {
  return (
    <img className={className} src={img(id)} alt={alt} loading={loading} />
  );
}
export function Select({ labels, value, onChange, label }) {
  return (
    <div className="controls v2-controls" role="group" aria-label={label}>
      {labels.map((name, i) => (
        <button
          key={name}
          type="button"
          aria-pressed={value === i}
          onClick={() => onChange(i)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
export function useStage(root, count, present) {
  const [index, setIndex] = useState(0);
  const trigger = useRef(null);
  useEffect(() => {
    if (present || reduced()) return;
    const s = ScrollTrigger.create({
      trigger: root.current,
      start: "top top+=66",
      end: "bottom bottom",
      onUpdate: ({ progress }) => setIndex(Math.round(progress * (count - 1))),
    });
    trigger.current = s;
    return () => {
      trigger.current = null;
      s.kill();
    };
  }, [root, count, present]);
  function select(next) {
    setIndex(next);
    if (trigger.current) {
      const s = trigger.current;
      window.scrollTo({
        top: s.start + ((s.end - s.start) * next) / (count - 1),
        behavior: "instant",
      });
    }
  }
  usePresentationAction(root, present, (action) => {
    if (action === "replay") {
      select(0);
      return true;
    }
    if (action === "previous" && index > 0) {
      select(index - 1);
      return true;
    }
    if (action === "advance" && index < count - 1) {
      select(index + 1);
      return true;
    }
    return false;
  });
  return [index, select];
}
export function usePresentationAction(root, present, perform) {
  const doAction = useRef(perform);
  doAction.current = perform;
  useEffect(() => {
    if (!present) return;
    const el = root.current;
    const handler = (event) => {
      if (doAction.current(event.detail)) event.preventDefault();
    };
    el.addEventListener("party-present", handler);
    return () => el.removeEventListener("party-present", handler);
  }, [root, present]);
}
export function useSwipe(next) {
  const start = useRef(null),
    dragged = useRef(false);
  return {
    dragged,
    handlers: {
      onPointerDown: (e) => {
        dragged.current = false;
        start.current = e.clientX;
      },
      onPointerMove: (e) => {
        if (start.current !== null && Math.abs(e.clientX - start.current) > 10) {
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      },
      onPointerUp: (e) => {
        if (start.current === null) return;
        const dx = e.clientX - start.current;
        start.current = null;
        if (Math.abs(dx) > 38) {
          dragged.current = true;
          next(dx < 0 ? 1 : -1);
        }
      },
      onPointerCancel: () => {
        start.current = null;
      },
      onDragStart: (e) => e.preventDefault(),
    },
  };
}
export function Lightbox({ open, onClose, children, label }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      className="v2-dialog"
      aria-label={label}
      ref={dialog}
      onClose={onClose}
    >
      {open && (
        <>
          <div className="v2-dialog-bar">
            <span>{label}</span>
            <button onClick={() => dialog.current.close()}>CLOSE ×</button>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
export function useDeckAnimation(ref, key) {
  useEffect(() => {
    if (reduced()) return;
    const context = gsap.context(
      () =>
        gsap.fromTo(
          "[data-animate]",
          { opacity: 0.4, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.33,
            clearProps: "opacity,transform",
            ease: "power2.out",
          },
        ),
      ref,
    );
    return () => context.revert();
  }, [ref, key]);
}
