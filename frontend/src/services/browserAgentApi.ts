/**
 * API client for CUA Browser Agent
 */

const API_BASE_URL = import.meta.env.VITE_BROWSER_AGENT_API_URL || 'http://localhost:8001';

export interface BrowserAgentResponse {
    status: string;
    message: string;
    task_id: string;
}

/**
 * Trigger the CUA browser agent to open Edge and navigate to Yutori Scout
 */
export async function triggerBrowserAgent(taskId: string): Promise<BrowserAgentResponse> {
    console.log('🚀 triggerBrowserAgent called with taskId:', taskId);
    console.log('📡 API_BASE_URL:', API_BASE_URL);

    const url = `${API_BASE_URL}/api/browser-agent/trigger`;
    console.log('📍 Full URL:', url);

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ task_id: taskId }),
        });

        console.log('📥 Response status:', response.status);

        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Failed to trigger browser agent' }));
            console.error('❌ API Error:', error);
            throw new Error(error.detail || 'Failed to trigger browser agent');
        }

        const result = await response.json();
        console.log('✅ API Success:', result);
        return result;
    } catch (error) {
        console.error('❌ Fetch Error:', error);
        throw error;
    }
}

/**
 * Check if the browser agent API is healthy
 */
export async function checkBrowserAgentHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/browser-agent/health`);
        return response.ok;
    } catch {
        return false;
    }
}
