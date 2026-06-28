import { API_URL, getAuthHeaders } from './config';

export async function loginApi(body: any) {
  return fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function registerApi(body: any) {
  return fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function oauthApi(body: any) {
  return fetch(`${API_URL}/auth/oauth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function getProfileApi(token: string) {
  return fetch(`${API_URL}/auth/me`, {
    headers: getAuthHeaders(token),
  });
}

export async function updateProfileApi(body: any) {
  return fetch(`${API_URL}/auth/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}
