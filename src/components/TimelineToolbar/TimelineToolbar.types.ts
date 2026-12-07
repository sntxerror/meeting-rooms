export type TimelineToolbarProps = {
  date: string;
  today: string;
  onDateChange: (date: string) => void;
  onCreate: () => void;
  className?: string;
};
