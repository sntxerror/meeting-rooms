import type { TimelineEdgeSide } from "./TimelineEdge.enums";

export type TimelineEdgeProps = {
  side: TimelineEdgeSide;
  onClick: () => void;
  className?: string;
};
