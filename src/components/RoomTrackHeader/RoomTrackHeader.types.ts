import type { RoomStatus } from "@/domain/booking/booking.types";

export type RoomTrackHeaderProps = {
  name: string;
  status?: RoomStatus;
  className?: string;
};
