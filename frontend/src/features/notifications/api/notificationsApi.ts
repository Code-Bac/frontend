import { apiRequest, encodePathSegment } from '../../../lib/api/client';
import type { NotificationCategory, NotificationsResponse } from '../types';

export const notificationsApi = {
  getNotifications: (params?: {
    unreadOnly?: boolean;
    category?: NotificationCategory;
    page?: number;
    pageSize?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params?.unreadOnly) sp.set('unreadOnly', 'true');
    if (params?.category) sp.set('category', params.category);
    if (params?.page) sp.set('page', String(params.page));
    if (params?.pageSize) sp.set('pageSize', String(params.pageSize));
    const query = sp.toString();
    return apiRequest<NotificationsResponse>(`/notifications${query ? `?${query}` : ''}`);
  },

  markAsRead: (notificationId: string) =>
    apiRequest<{ id: string; isRead: boolean }>(
      `/notifications/${encodePathSegment(notificationId, 'notificationId')}/read`,
      {
        method: 'POST',
      },
    ),

  markAllAsRead: () =>
    apiRequest<{ updatedCount: number }>('/notifications/read-all', {
      method: 'POST',
    }),
};
