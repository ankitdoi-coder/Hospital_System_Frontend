import React, { useState, useEffect } from 'react';
import {
    Heart, Brain, HeartPulse, Stethoscope, AlertTriangle,
    Calendar, User, UserRound, Plus, Minus, CheckCircle,
    Loader2, Zap, HelpCircle, X, Save
} from 'lucide-react';
import { checkSymptoms } from '../../Services/GenAIService';

const SYMPTOM_SUGGESTIONS = [
    "fever", "headache", "fatigue", "cough", "sore throat",
    "nausea", "vomiting", "diarrhea", "chest pain", "shortness of breath",
    "dizziness", "joint pain", "muscle aches", "rash", "swelling",
    "back pain", "abdominal pain", "chills", "sweating", "loss of appetite"
];

const URGENCY_STYLES = {
    High:   { bg: '#FEF2F2', border: '#FECACA', text: '#DC2626', icon: <Zap size={16} /> },
    Medium: { bg: '#FFFBEB', border: '#FDE68A', text: '#D97706', icon: <AlertTriangle size={16} /> },
    Low:    { bg: '#F0FDF4', border: '#BBF7D0', text: '#16A34A', icon: <CheckCircle size={16} /> },
};

const SymptomTracker = () => {
    const [form, setForm] = useState({
        symptoms: [],
        age: '',
        gender: 'Male',
        duration_days: ''
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSymptomChange = (symptom, checked) => {
        setForm(prev => ({
            ...prev,
            symptoms: checked
                ? [...prev.symptoms, symptom]
                : prev.symptoms.filter(s => s !== symptom)
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.symptoms.length) {
            setError('Please select at least one symptom');
            return;
        }
        if (!form.age || form.age < 1 || form.age > 120) {
            setError('Please enter a valid age (1-120)');
            return;
        }

        setLoading(true);
        try {
            const data = await checkSymptoms({
                symptoms: form.symptoms,
                age: parseInt(form.age),
                gender: form.gender,
                duration_days: form.duration_days ? parseInt(form.duration_days) : undefined
            });
            setResult(data);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to analyze symptoms. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setForm({ symptoms: [], age: '', gender: 'Male', duration_days: '' });
        setResult(null);
        setError('');
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Header */}
                <div className="bg-white border-b border-slate-200 border-l-4 border-l-teal-700 px-8 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-11 h-11 bg-teal-700 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Brain className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">AI Symptom Tracker</h2>
                            <p className="text-slate-500 text-sm mt-0.5">
                                Powered by LangChain + Groq • Get possible conditions & urgency levels
                            </p>
                        </div>
                    </div>
                    <p className="text-slate-600 text-xs mt-3 flex items-center space-x-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                        <HelpCircle className="w-4 h-4 text-teal-700 flex-shrink-0" />
                        <span>This is AI-generated information and not a substitute for professional medical advice.</span>
                    </p>
                </div>

                <div className="p-8">
                    {!result ? (
                        /* ─── INPUT FORM ─── */
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Symptoms */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                    <Heart className="w-5 h-5 text-teal-700" />
                                    Symptoms (select all that apply)
                                </label>
                                <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto p-3 border border-slate-200 rounded-xl bg-slate-50">
                                    {SYMPTOM_SUGGESTIONS.map(symptom => (
                                        <label key={symptom} className="flex items-center gap-2 cursor-pointer px-3 py-2 bg-white border border-slate-200 rounded-lg hover:border-teal-400 hover:bg-teal-50/40 transition-colors">
                                            <input
                                                type="checkbox"
                                                checked={form.symptoms.includes(symptom)}
                                                onChange={(e) => handleSymptomChange(symptom, e.target.checked)}
                                                className="w-4 h-4 text-teal-700 border-slate-300 rounded focus:ring-teal-600"
                                            />
                                            <span className="capitalize text-sm text-slate-700">{symptom.replace('_', ' ')}</span>
                                        </label>
                                    ))}
                                </div>
                                {form.symptoms.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {form.symptoms.map(s => (
                                            <span key={s} className="inline-flex items-center gap-1 px-3 py-1 bg-teal-50 border border-teal-200 text-teal-800 rounded-full text-sm font-medium">
                                                {s.replace('_', ' ')}
                                                <button type="button" onClick={() => handleSymptomChange(s, false)} className="hover:text-teal-950">×</button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Patient Info */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Age</label>
                                    <input
                                        type="number"
                                        name="age"
                                        value={form.age}
                                        onChange={handleInputChange}
                                        min="1"
                                        max="120"
                                        required
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-teal-600 text-slate-900 placeholder-slate-400 bg-white"
                                        placeholder="e.g., 28"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">Gender</label>
                                    <select
                                        name="gender"
                                        value={form.gender}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-teal-600 text-slate-900 bg-white"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-1">
                                        Duration <Calendar className="w-4 h-4" />
                                    </label>
                                    <input
                                        type="number"
                                        name="duration_days"
                                        value={form.duration_days}
                                        onChange={handleInputChange}
                                        min="0"
                                        max="365"
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-teal-600 text-slate-900 placeholder-slate-400 bg-white"
                                        placeholder="Days (optional)"
                                    />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-4 pt-4 border-t border-slate-200">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white py-3 px-6 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Analyzing with LangChain + Groq...
                                        </>
                                    ) : (
                                        <>
                                            <Brain className="w-5 h-5" />
                                            Analyze Symptoms
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleClear}
                                    className="px-6 py-3.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                                >
                                    Clear
                                </button>
                            </div>
                        </form>
                    ) : (
                        /* ─── RESULTS ─── */
                        <div className="space-y-6 animate-fade-in">
                            {/* Patient Profile */}
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-slate-900 mb-2 flex items-center gap-2">
                                    <Brain className="w-5 h-5 text-teal-700" />
                                    Patient Profile
                                </h3>
                                <p className="text-slate-700">{result.patient_profile}</p>
                            </div>

                            {/* Possible Conditions */}
                            <div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                    <Stethoscope className="w-5 h-5 text-teal-700" />
                                    Possible Conditions (ordered by likelihood)
                                </h3>
                                <div className="space-y-4">
                                    {result.possible_conditions.map((condition, idx) => {
                                        const style = URGENCY_STYLES[condition.urgency] || URGENCY_STYLES.Low;
                                        return (
                                            <div key={idx} className={`border-l-4 rounded-xl p-5 ${style.bg} border-${style.border.split(' ')[0]} transition-all hover:shadow-md`}>
                                                <div className="flex items-start gap-4">
                                                    <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ background: style.bg, border: `1px solid ${style.border}` }}>
                                                        <span className="font-bold text-lg" style={{ color: style.text }}>{idx + 1}</span>
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-2">
                                                            <h4 className="font-semibold text-gray-900">{condition.condition}</h4>
                                                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold" style={{ background: style.bg, border: `1px solid ${style.border}`, color: style.text }}>
                                                                {style.icon}
                                                                {condition.urgency} Urgency
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-700 mb-2">{condition.description}</p>
                                                        <p className="text-sm text-teal-700 font-medium flex items-center gap-1">
                                                            <UserRound className="w-3.5 h-3.5" /> Recommended: <span className="capitalize">{condition.recommended_specialist}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* General Advice */}
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center gap-2">
                                    <HeartPulse className="w-5 h-5" />
                                    Self-Care Advice
                                </h3>
                                <p className="text-blue-800 whitespace-pre-line">{result.general_advice}</p>
                            </div>

                            {/* Disclaimer */}
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                                <p className="text-amber-800 text-sm flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                                    <strong>Disclaimer:</strong> {result.disclaimer}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-4 pt-4 border-t border-slate-200">
                                <button
                                    onClick={handleClear}
                                    className="flex-1 flex items-center justify-center gap-2 bg-teal-700 text-white py-3 px-6 rounded-lg shadow-sm hover:bg-teal-800 transition-colors font-semibold"
                                >
                                    <Plus className="w-5 h-5" />
                                    New Analysis
                                </button>
                                <button className="px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium inline-flex items-center">
                                    <Save className="w-4 h-4 mr-1.5" />
                                    Save to History
                                </button>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                            {error}
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(8px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in { animation: fade-in 0.3s ease-out; }
            `}</style>
        </div>
    );
};

export default SymptomTracker;