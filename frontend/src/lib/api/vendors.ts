import { API_URL, getAuthHeaders } from './config';

export async function fetchVendorsApi(token?: string) {
  return fetch(`${API_URL}/vendors`, {
    headers: getAuthHeaders(token),
  });
}

export async function createVendorApi(body: any) {
  return fetch(`${API_URL}/vendors`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function updateVendorApi(vendorId: string, body: any) {
  return fetch(`${API_URL}/vendors/${vendorId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function deleteVendorApi(vendorId: string) {
  return fetch(`${API_URL}/vendors/${vendorId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
}
