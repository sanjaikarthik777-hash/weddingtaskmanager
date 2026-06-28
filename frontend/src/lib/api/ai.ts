import { API_URL, getAuthHeaders } from './config';

export async function askAiApi(messages: any[]) {
  return fetch(`${API_URL}/ai/chat`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ messages }),
  });
}

export async function applyAiPlanApi(plan: any) {
  return fetch(`${API_URL}/ai/apply`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ plan }),
  });
}
