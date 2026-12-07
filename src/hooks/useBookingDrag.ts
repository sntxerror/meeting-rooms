import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { BookingEdge } from "@/domain/booking/booking.enums";
import type { Booking, BookingDraft } from "@/domain/booking/booking.types";
import { diffDays, toMinutes } from "@/domain/booking/time";
import { getDropTarget, getResizeTarget } from "@/lib/timeline/drop";
import { DAY_WIDTH, minutesToX } from "@/lib/timeline/scale";

const THRESHOLD_PX = 4;
const EDGE_PX = 48;
const SCROLL_STEP_PX = 14;

type Options = {
  viewportRef: RefObject<HTMLElement | null>;
  /** Element whose left edge is the start of `dates[0]`. */
  canvasRef: RefObject<HTMLElement | null>;
  dates: readonly string[];
  onDrop: (booking: Booking, target: BookingDraft) => void;
};

export type Drag = {
  booking: Booking;
  target: BookingDraft;
  edge?: BookingEdge;
};

export function isChanged(booking: Booking, target: BookingDraft): boolean {
  return (
    target.date !== booking.date ||
    target.start !== booking.start ||
    target.end !== booking.end
  );
}

export function useBookingDrag(options: Options) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const latest = useRef(options);
  const cancel = useRef<(() => void) | null>(null);

  useEffect(() => {
    latest.current = options;
  });
  useEffect(() => () => cancel.current?.(), []);

  function startDrag(
    booking: Booking,
    event: ReactPointerEvent<HTMLElement>,
    edge?: BookingEdge,
  ) {
    const { canvasRef, dates } = latest.current;
    const canvas = canvasRef.current;
    if (!canvas) return;

    cancel.current?.();
    const { clientX: originX, clientY: originY, pointerId } = event;
    const dayLeft = diffDays(dates[0] ?? booking.date, booking.date) * DAY_WIDTH;
    const time = edge === BookingEdge.End ? booking.end : booking.start;
    const anchor = dayLeft + minutesToX(toMinutes(time));
    // How far from it the pointer took hold; unaffected by scrolling.
    const grab = originX - canvas.getBoundingClientRect().left - anchor;
    let pointerX = originX;
    let target: BookingDraft | null = null;
    let frame = 0;

    function update() {
      const x = pointerX - canvas!.getBoundingClientRect().left - grab;
      target = edge
        ? getResizeTarget(booking, edge, x - dayLeft)
        : getDropTarget(booking, x, latest.current.dates);
      setDrag({ booking, target, edge });
    }

    function autoScroll() {
      const viewport = latest.current.viewportRef.current;
      if (viewport) {
        const { left, right } = viewport.getBoundingClientRect();
        const step =
          pointerX < left + EDGE_PX
            ? -SCROLL_STEP_PX
            : pointerX > right - EDGE_PX
              ? SCROLL_STEP_PX
              : 0;
        if (step) {
          viewport.scrollLeft += step;
          update();
        }
      }
      frame = requestAnimationFrame(autoScroll);
    }

    function handleMove(move: PointerEvent) {
      if (move.pointerId !== pointerId) return;
      const distance = Math.hypot(move.clientX - originX, move.clientY - originY);
      if (!target && distance < THRESHOLD_PX) return;
      if (!target) frame = requestAnimationFrame(autoScroll);
      move.preventDefault();
      pointerX = move.clientX;
      update();
    }

    function stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("keydown", handleKey, true);
      cancel.current = null;
      setDrag(null);
    }

    function handleUp(up: PointerEvent) {
      if (up.pointerId !== pointerId) return;
      const result = target;
      stop();
      if (result && isChanged(booking, result)) latest.current.onDrop(booking, result);
    }

    function handleKey(key: KeyboardEvent) {
      if (key.key !== "Escape") return;
      key.stopPropagation();
      stop();
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("keydown", handleKey, true);
    cancel.current = stop;
  }

  return { drag, startDrag };
}
