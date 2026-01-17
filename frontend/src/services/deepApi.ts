import axios from 'axios';

// Use the proxy server to avoid CORS issues
const DEEP_API_URL = import.meta.env.VITE_DEEP_API_URL || 'http://localhost:8004';

export interface QueryRequest {
    message: string;
}

export interface QueryResponse {
    response: string;
    raw?: any;
}

export interface DeepResearchResponse {
    response: string;
    raw?: any;
}

export const deepApi = {
    /**
     * Send a query to the deep research agent using the /query endpoint
     */
    research: async (query: string): Promise<DeepResearchResponse> => {
        const response = await axios.post<QueryResponse>(
            `${DEEP_API_URL}/query`,
            { message: query }
        );
        return {
            response: response.data.response,
            raw: response.data.raw
        };
    },

    /**
     * Check API health
     */
    healthCheck: async (): Promise<any> => {
        const response = await axios.get(`${DEEP_API_URL}/health`);
        return response.data;
    }
};
