import { API_URL, getAuthHeaders } from './config';

export async function fetchNotificationsApi(token?: string) {
  return fetch(`${API_URL}/notifications`, {
    headers: getAuthHeaders(token),
  });
}

export async function markAllNotificationsReadApi() {
  return fetch(`${API_URL}/notifications/mark-all-read`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
}

export async function markNotificationReadApi(notificationId: string) {
  return fetch(`${API_URL}/notifications/${notificationId}/read`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
}

// Simulation trigger helper
export async function createSimulationNotificationApi(text: string) {
  return fetch(`${API_URL}/notifications`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text, type: 'info' }),
  });
}
