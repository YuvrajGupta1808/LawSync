// Use proxy in development to avoid CORS issues
const SQL_API_BASE_URL = import.meta.env.DEV
    ? "/api/sql"
    : "https://combine-div-lets-ranges.trycloudflare.com";

export interface SqlChatRequest {
    query: string;
}

export interface SqlChatResponse {
    response: string;
    image_url?: string;
}

export const sqlApi = {
    chat: async (query: string): Promise<SqlChatResponse> => {
        try {
            console.log("Sending SQL query:", query);

            const response = await fetch(`${SQL_API_BASE_URL}/chat`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ query }),
            });

            console.log("Response status:", response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error("API Error Response:", errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("API Response:", data);
            return data;
        } catch (error) {
            console.error("SQL API Error:", error);
            throw error;
        }
    },
};
