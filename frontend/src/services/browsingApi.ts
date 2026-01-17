/**
 * Browsing Agent API Service
 * Chat-based form automation using Strands + Gemini
 */

const API_BASE_URL = import.meta.env.VITE_BROWSING_API_URL || 'http://localhost:8003';

export interface FormField {
    name: string;
    type: string;
    label: string;
    required: boolean;
    placeholder?: string;
    options?: string[];
}

export interface FormStructure {
    form_type: string;
    form_name: string;
    fields: FormField[];
    submit_button_text: string;
}

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface ChatResponse {
    session_id: string;
    message: string;
    history: ChatMessage[];
}

export interface FillFormResponse {
    success: boolean;
    task_id: string;
    view_url: string;
    status: string;
    result?: string;
    error?: string;
}

/**
 * Send a chat message to the browsing agent
 */
export async function sendChatMessage(message: string, sessionId?: string): Promise<ChatResponse> {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, session_id: sessionId }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }));
        throw new Error(error.detail || 'Chat request failed');
    }

    return response.json();
}

/**
 * Create a new chat session
 */
export async function createChatSession(): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/api/chat/sessions`, {
        method: 'POST',
    });

    if (!response.ok) {
        throw new Error('Failed to create session');
    }

    const data = await response.json();
    return data.session_id;
}

/**
 * Get chat history for a session
 */
export async function getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    const response = await fetch(`${API_BASE_URL}/api/chat/sessions/${sessionId}`);

    if (!response.ok) {
        throw new Error('Failed to get chat history');
    }

    const data = await response.json();
    return data.history;
}

/**
 * Delete a chat session
 */
export async function deleteChatSession(sessionId: string): Promise<void> {
    await fetch(`${API_BASE_URL}/api/chat/sessions/${sessionId}`, {
        method: 'DELETE',
    });
}

/**
 * Analyze a form (direct API call)
 */
export async function analyzeForm(url: string, description?: string): Promise<FormStructure> {
    const response = await fetch(`${API_BASE_URL}/api/forms/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, description }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }));
        throw new Error(error.detail || 'Form analysis failed');
    }

    return response.json();
}

/**
 * Fill a form (direct API call)
 */
export async function fillForm(
    url: string,
    formData: Record<string, any>,
    description?: string
): Promise<FillFormResponse> {
    const response = await fetch(`${API_BASE_URL}/api/forms/fill`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, form_data: formData, description }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }));
        throw new Error(error.detail || 'Form fill failed');
    }

    return response.json();
}

/**
 * Check API health
 */
export async function checkHealth(): Promise<{ status: string; service: string }> {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
        throw new Error('Health check failed');
    }

    return response.json();
}
