import { API_URL, getAuthHeaders } from './config';

export async function fetchGuestsApi(token?: string) {
  return fetch(`${API_URL}/guests`, {
    headers: getAuthHeaders(token),
  });
}

export async function createGuestApi(body: any) {
  return fetch(`${API_URL}/guests`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function updateGuestApi(guestId: string, body: any) {
  return fetch(`${API_URL}/guests/${guestId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function deleteGuestApi(guestId: string) {
  return fetch(`${API_URL}/guests/${guestId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
}
