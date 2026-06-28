import { API_URL, getAuthHeaders } from './config';

export async function fetchTimelineApi(token?: string) {
  return fetch(`${API_URL}/timeline`, {
    headers: getAuthHeaders(token),
  });
}

export async function updateTimelineApi(milestoneId: string, body: any) {
  return fetch(`${API_URL}/timeline/${milestoneId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}
