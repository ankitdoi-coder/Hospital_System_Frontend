import apiClient from '../API/apiClient';
import { checkSymptoms } from './GenAIService';

export const askChatbot = async (message) => {
    const response = await apiClient.post('/api/patient/chatbot/ask', { message });
    return response.data; // { reply: "..." }
};

// Re-export symptom checker for use in ChatWidget and other components
export { checkSymptoms };

const chatbotService = {
    askChatbot,
    checkSymptoms
};

export default chatbotService;