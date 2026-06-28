import { API_URL, getAuthHeaders } from './config';

export async function fetchTasksApi(showArchived: boolean) {
  return fetch(`${API_URL}/tasks?archived=${showArchived}`, {
    headers: getAuthHeaders(),
  });
}

export async function fetchTasksSimpleApi() {
  return fetch(`${API_URL}/tasks`, {
    headers: getAuthHeaders(),
  });
}

export async function fetchTaskDetailsApi(taskId: string) {
  return fetch(`${API_URL}/tasks/${taskId}`, {
    headers: getAuthHeaders(),
  });
}

export async function createTaskApi(body: any) {
  return fetch(`${API_URL}/tasks`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function updateTaskApi(taskId: string, body: any) {
  return fetch(`${API_URL}/tasks/${taskId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
}

export async function deleteTaskApi(taskId: string) {
  return fetch(`${API_URL}/tasks/${taskId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
}

export async function archiveTaskApi(taskId: string) {
  return fetch(`${API_URL}/tasks/${taskId}/archive`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
}

export async function restoreTaskApi(taskId: string) {
  return fetch(`${API_URL}/tasks/${taskId}/restore`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
}

export async function duplicateTaskApi(taskId: string) {
  return fetch(`${API_URL}/tasks/${taskId}/duplicate`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
}

// Comments APIs
export async function fetchTaskCommentsApi(taskId: string) {
  return fetch(`${API_URL}/tasks/${taskId}/comments`, {
    headers: getAuthHeaders(),
  });
}

export async function postTaskCommentApi(taskId: string, text: string) {
  return fetch(`${API_URL}/tasks/${taskId}/comments`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
}
