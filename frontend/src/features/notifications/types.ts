export type NotificationCategory =
  'curriculum' | 'assessment' | 'community' | 'review' | 'system' | 'parent';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  titleAr?: string;
  body: string;
  bodyAr?: string;
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface NotificationsResponse {
  items: NotificationItem[];
  unreadCount: number;
  totalCount: number;
}
