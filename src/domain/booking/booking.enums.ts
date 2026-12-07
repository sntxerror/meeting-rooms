export enum BookingRuleCode {
  InvalidDate = "INVALID_DATE",
  InvalidStart = "INVALID_START",
  InvalidEnd = "INVALID_END",
  StartOutsideWorkday = "START_OUTSIDE_WORKDAY",
  EndOutsideWorkday = "END_OUTSIDE_WORKDAY",
  StartNotBeforeEnd = "START_NOT_BEFORE_END",
  TooShort = "TOO_SHORT",
  TooLong = "TOO_LONG",
  InPast = "IN_PAST",
  Overlap = "OVERLAP",
  /** The booking being changed or deleted has already started. */
  Locked = "BOOKING_LOCKED",
}
