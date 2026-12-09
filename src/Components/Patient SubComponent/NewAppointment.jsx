import React, { useState, useEffect } from 'react';
import { getDoctors, bookAppointment } from '../../Services/PatientService.js';
import { setupAxiosInterceptors } from '../../Services/AuthService.js';

const TIME_SLOTS = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
];

const NewAppointment = () => {
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [appointmentDate, setAppointmentDate] = useState('');
    const [appointmentTime, setAppointmentTime] = useState('');
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [doctorsLoading, setDoctorsLoading] = useState(true);

    useEffect(() => {
        setupAxiosInterceptors();
        const fetchDoctors = async () => {
            try {
                // Your backend's /api/patient/doctors endpoint currently
                // returns a plain array, NOT the { content, totalPages }
                // paginated shape the other endpoints use. Handle both so
                // this keeps working if the backend is later changed to
                // paginate. Also request a larger page size in case it
                // does paginate, so the dropdown isn't capped at 10.
                const response = await getDoctors(0, 200);
                const list = Array.isArray(response) ? response : (response?.content || []);
                setDoctors(list);
            } catch (error) {
                console.error('Failed to fetch doctors:', error);
                setDoctors([]);
            } finally {
                setDoctorsLoading(false);
            }
        };
        fetchDoctors();
    }, []);

    const selectedDoctorObj = doctors.find(d => String(d.id) === String(selectedDoctor));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const appointmentData = {
                doctorId: parseInt(selectedDoctor),
                appointmentDate: appointmentDate,
                appointmentTime: appointmentTime ? `${appointmentTime}:00` : null,
                reasonForVisit: reason || null
            };

            await bookAppointment(appointmentData);

            setSelectedDoctor('');
            setAppointmentDate('');
            setAppointmentTime('');
            setReason('');

            alert('Appointment booked successfully!');
        } catch (error) {
            console.error('Failed to book appointment:', error);
            alert('Failed to book appointment. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="bg-white border border-slate-200 border-l-4 border-l-teal-700 rounded-xl p-6 mb-6 shadow-sm flex items-center gap-4">
                <div className="w-11 h-11 rounded-lg bg-teal-700 text-white flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Book New Appointment</h2>
                    <p className="text-slate-500 text-sm mt-0.5">Schedule a consultation with one of our specialists</p>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-7">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Doctor Selection */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Select Doctor
                        </label>
                        <div className="relative">
                            <select
                                value={selectedDoctor}
                                onChange={(e) => setSelectedDoctor(e.target.value)}
                                required
                                disabled={doctorsLoading}
                                className="w-full appearance-none border border-slate-300 bg-white rounded-lg pl-4 pr-10 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 disabled:opacity-60 transition-all"
                            >
                                <option value="">
                                    {doctorsLoading ? 'Loading doctors…' : 'Choose a doctor...'}
                                </option>
                                {doctors.map(doctor => (
                                    <option key={doctor.id} value={doctor.id}>
                                        Dr. {doctor.firstName} {doctor.lastName} — {doctor.specialty}
                                    </option>
                                ))}
                            </select>
                            <svg className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>

                        {selectedDoctorObj && (
                            <div className="mt-3 flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
                                <div className="w-9 h-9 rounded-lg bg-teal-700 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        Dr. {selectedDoctorObj.firstName} {selectedDoctorObj.lastName}
                                    </p>
                                    <p className="text-xs text-teal-700 font-semibold">{selectedDoctorObj.specialty}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Date + Time */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Appointment Date
                            </label>
                            <input
                                type="date"
                                value={appointmentDate}
                                onChange={(e) => setAppointmentDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                required
                                className="w-full border border-slate-300 bg-white rounded-lg px-4 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Appointment Time
                            </label>
                            <div className="relative">
                                <select
                                    value={appointmentTime}
                                    onChange={(e) => setAppointmentTime(e.target.value)}
                                    required
                                    className="w-full appearance-none border border-slate-300 bg-white rounded-lg pl-4 pr-10 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-all"
                                >
                                    <option value="">Select time...</option>
                                    {TIME_SLOTS.map(time => (
                                        <option key={time} value={time}>{time}</option>
                                    ))}
                                </select>
                                <svg className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Reason */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Reason for Visit <span className="text-slate-400 font-normal">(optional)</span>
                        </label>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={4}
                            placeholder="Describe your symptoms or reason for the appointment..."
                            className="w-full border border-slate-300 bg-white rounded-lg px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 transition-all resize-none"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white py-3 px-4 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold text-sm"
                    >
                        {loading ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                Booking...
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Book Appointment
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default NewAppointment;