/**
 * Scout API Service
 * Handles all communication with the Scout Agent backend
 */

const API_BASE_URL = import.meta.env.VITE_SCOUT_API_URL || 'http://localhost:8000';

export interface EnhancedPrompt {
    id: number;
    text: string;
}

export interface Scout {
    id: string;
    query: string;
    display_name: string;
    status: 'active' | 'paused' | 'done';
    created_at: string;
    next_output_timestamp: string | null;
    output_interval: number;
}

export interface ScoutUpdate {
    id: string;
    timestamp: number;
    content: string;
    citations: Array<{
        id: string;
        url: string;
        preview_data: Record<string, any>;
    }>;
}

/**
 * Generate enhanced prompt variations
 */
export async function enhancePrompt(query: string): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/enhance`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
    });

    if (!response.ok) {
        throw new Error(`Failed to enhance prompt: ${response.statusText}`);
    }

    const data = await response.json();
    return data.enhanced_prompts;
}

/**
 * Create a new scout
 */
export async function createScout(
    query: string,
    outputInterval: number = 86400,
    userTimezone: string = Intl.DateTimeFormat().resolvedOptions().timeZone
): Promise<{
    scout_id: string;
    query: string;
    display_name: string;
    next_run: string | null;
    created_at: string;
}> {
    const response = await fetch(`${API_BASE_URL}/scouts`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            query,
            output_interval: outputInterval,
            user_timezone: userTimezone,
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to create scout: ${response.statusText}`);
    }

    return response.json();
}

/**
 * List all scouts
 */
export async function listScouts(): Promise<{ scouts: Scout[]; total: number }> {
    const response = await fetch(`${API_BASE_URL}/scouts`);

    if (!response.ok) {
        throw new Error(`Failed to list scouts: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Get scout details
 */
export async function getScout(scoutId: string): Promise<Scout> {
    const response = await fetch(`${API_BASE_URL}/scouts/${scoutId}`);

    if (!response.ok) {
        throw new Error(`Failed to get scout: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Get scout updates
 */
export async function getScoutUpdates(
    scoutId: string,
    pageSize: number = 20
): Promise<{
    updates: ScoutUpdate[];
    total_updates: number;
    next_cursor: string | null;
    prev_cursor: string | null;
}> {
    const response = await fetch(
        `${API_BASE_URL}/scouts/${scoutId}/updates?page_size=${pageSize}`
    );

    if (!response.ok) {
        throw new Error(`Failed to get scout updates: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Delete a scout
 */
export async function deleteScout(scoutId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/scouts/${scoutId}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error(`Failed to delete scout: ${response.statusText}`);
    }
}

/**
 * Pause a scout (mark as done)
 */
export async function pauseScout(scoutId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/scouts/${scoutId}/pause`, {
        method: 'POST',
    });

    if (!response.ok) {
        throw new Error(`Failed to pause scout: ${response.statusText}`);
    }
}

/**
 * Mark a scout as done
 */
export async function markScoutAsDone(scoutId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/scouts/${scoutId}/done`, {
        method: 'POST',
    });

    if (!response.ok) {
        throw new Error(`Failed to mark scout as done: ${response.statusText}`);
    }
}

/**
 * Update scout settings (interval or timezone)
 */
export async function updateScout(
    scoutId: string,
    outputInterval?: number,
    userTimezone?: string
): Promise<Scout> {
    const response = await fetch(`${API_BASE_URL}/scouts/${scoutId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            output_interval: outputInterval,
            user_timezone: userTimezone,
        }),
    });

    if (!response.ok) {
        throw new Error(`Failed to update scout: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Check API health
 */
export async function checkHealth(): Promise<{ status: string }> {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
        throw new Error(`Health check failed: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Email Settings Types
 */
export interface SubscriberResult {
    email: string;
    status: 'added' | 'removed' | 'already_subscribed' | 'not_found' | 'invalid' | 'permission_denied';
}

export interface EmailSettingsResponse {
    scout_id: string;
    skip_email?: boolean;
    subscribers_added?: SubscriberResult[];
    subscribers_removed?: SubscriberResult[];
    message: string;
}

export interface UpdateEmailSettingsRequest {
    skip_email?: boolean;
    subscribers_to_add?: string[];
    subscribers_to_remove?: string[];
}

/**
 * Update email settings for a scout
 */
export async function updateEmailSettings(
    scoutId: string,
    settings: UpdateEmailSettingsRequest
): Promise<EmailSettingsResponse> {
    const response = await fetch(`${API_BASE_URL}/scouts/${scoutId}/email-settings`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }));
        throw new Error(error.detail || `Failed to update email settings: ${response.statusText}`);
    }

    return response.json();
}
