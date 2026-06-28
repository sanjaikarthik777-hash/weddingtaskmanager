import { API_URL, getAuthHeaders } from './config';

export async function fetchBudgetSummaryApi(token?: string) {
  return fetch(`${API_URL}/budget/summary`, {
    headers: getAuthHeaders(token),
  });
}

export async function fetchBudgetItemsApi(token?: string) {
  return fetch(`${API_URL}/budget`, {
    headers: getAuthHeaders(token),
  });
}

export async function createBudgetItemApi(body: any) {
  return fetch(`${API_URL}/budget`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function updateBudgetItemApi(itemId: string, body: any) {
  return fetch(`${API_URL}/budget/${itemId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function deleteBudgetItemApi(itemId: string) {
  return fetch(`${API_URL}/budget/${itemId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
}
