export interface HolidayEventItem {
  _id: string;
  date: string;
  type: 'HOLIDAY' | 'EVENT' | 'LEAVE';
  userId: string;
  title: string;
  description: string;
  duration: 'FULL_DAY' | 'HALF_DAY';
  createdAt: string;
}
