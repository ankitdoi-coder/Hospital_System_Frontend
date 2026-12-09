import apiClient from '../API/apiClient';

/**
 * GenAI Service - Symptom Tracker using LangChain + Groq
 * Calls: POST /api/ai/symptom-check (via Gateway -> GenAI Service)
 */
export const checkSymptoms = async ({ symptoms, age, gender, duration_days }) => {
    const response = await apiClient.post('/api/ai/symptom-check', {
        symptoms,
        age,
        gender,
        duration_days
    });
    return response.data; // SymptomResponse
};

export default { checkSymptoms };