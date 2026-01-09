
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { PhoneCall, PlusCircle, ChevronLeft, ChevronRight, Dot } from 'lucide-react';
import { Section, Modal } from './ui-elements';
import { Lead, User, Appointment } from '@/lib/types';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday } from 'date-fns';
import { vi } from 'date-fns/locale';

const CalendarView = ({ appointments, currentDate, setCurrentDate, onDayClick }: { appointments: Appointment[], currentDate: Date, setCurrentDate: React.Dispatch<React.SetStateAction<Date>>, onDayClick: (date: Date) => void }) => {

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const appointmentsByDate = useMemo(() => {
        const map = new Map<string, Appointment[]>();
        appointments.forEach(app => {
            const dateKey = app.appointmentDate;
            if (!map.has(dateKey)) map.set(dateKey, []);
            map.get(dateKey)?.push(app);
        });
        return map;
    }, [appointments]);

    const changeMonth = (amount: number) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() + amount);
            return newDate;
        });
    };

    return (
        <div className="bg-white p-4 rounded-xl border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronLeft /></button>
                <h3 className="font-semibold text-lg text-gray-800 capitalize">
                    {format(currentDate, 'MMMM yyyy', { locale: vi })}
                </h3>
                <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronRight /></button>
            </div>
            <div className="grid grid-cols-7 text-center font-bold text-sm text-gray-600 mb-2">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {days.map((day, index) => {
                    const dateKey = format(day, 'yyyy-MM-dd');
                    const dayAppointments = appointmentsByDate.get(dateKey) || [];
                    const isCurrentMonth = isSameMonth(day, currentDate);
                    const isDayToday = isToday(day);

                    return (
                        <div key={index} className={`border rounded-lg p-1.5 h-28 overflow-y-auto text-xs cursor-pointer hover:bg-gray-100 ${isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'}`} onClick={() => onDayClick(day)}>
                            <span className={`flex items-center justify-center w-6 h-6 rounded-full ${isDayToday ? 'bg-green-600 text-white font-bold' : ''}`}>
                                {format(day, 'd')}
                            </span>
                            <div className="mt-1 space-y-1">
                                {dayAppointments.map(app => (
                                    <div key={app.id} className="flex items-center gap-1 p-1 bg-blue-100 rounded">
                                        <Dot className="text-blue-600 flex-shrink-0" size={16} />
                                        <p className="truncate text-blue-900">{app.leadName}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};


export const AdmissionsSchedulePage = ({
    leads,
    staff,
    appointments,
    onAddAppointment,
}: {
    leads: Lead[];
    staff: User[];
    appointments: Appointment[];
    onAddAppointment: (data: Omit<Appointment, 'id' | 'status'>) => void;
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());

    const handleAddAppointment = (newAppointmentData: Omit<Appointment, 'id' | 'status'>) => {
        onAddAppointment(newAppointmentData);
        setIsModalOpen(false);
    }

    const upcomingAppointments = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return appointments
            .filter(app => new Date(app.appointmentDate) >= today && app.status === 'scheduled')
            .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime() || a.appointmentTime.localeCompare(b.appointmentTime));
    }, [appointments]);


    return (
        <Section
            title="Lịch hẹn & Gọi tư vấn"
            icon={PhoneCall}
            actions={
                <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                    <PlusCircle size={16} />
                    Tạo Lịch Hẹn
                </button>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <CalendarView
                        appointments={appointments}
                        currentDate={currentDate}
                        setCurrentDate={setCurrentDate}
                        onDayClick={(date) => console.log('Selected date:', date)}
                    />
                </div>
                <div className="space-y-4">
                    <h3 className="font-semibold text-gray-800">Lịch hẹn sắp tới</h3>
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                        {upcomingAppointments.length > 0 ? upcomingAppointments.map(app => (
                            <div key={app.id} className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                                <p className="font-semibold text-gray-900">{app.leadName}</p>
                                <p className="text-sm text-gray-600 font-medium">{format(new Date(app.appointmentDate), 'EEEE, dd/MM/yyyy', { locale: vi })} lúc {app.appointmentTime}</p>
                                <p className="text-xs text-gray-500 mt-1">Phụ trách: {app.assignedTo}</p>
                            </div>
                        )) : (
                            <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-lg">
                                <p>Không có lịch hẹn nào sắp tới.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <AppointmentAddModal
                    leads={leads}
                    staff={staff}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleAddAppointment}
                />
            )}
        </Section>
    );
};

export const AppointmentAddModal = ({ leads, staff, onClose, onSave, currentUser }: {
    leads: Lead[],
    staff: User[],
    onClose: () => void,
    onSave: (data: Omit<Appointment, 'id' | 'status'>) => void,
    currentUser?: User
}) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const [formData, setFormData] = useState({
        leadId: '',
        assignedTo: currentUser?.name || '',
        appointmentDate: today,
        appointmentTime: '09:00',
        type: 'call' as 'call' | 'meeting' | 'note',
        leadName: '', // For personal notes
    });

    useEffect(() => {
        if (formData.type !== 'note' && leads.length > 0) {
            setFormData(prev => ({ ...prev, leadId: leads.filter(l => l.status !== 'Đã chốt' && l.status !== 'Không tiềm năng')[0]?.id || '' }))
        }
        if (currentUser) {
            setFormData(prev => ({ ...prev, assignedTo: currentUser.name }));
        }
    }, [formData.type, leads, currentUser]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        let finalData = { ...formData };
        if (formData.type !== 'note') {
            const lead = leads.find(l => l.id === formData.leadId);
            if (!lead) {
                alert('Lead không hợp lệ!');
                return;
            }
            finalData.leadName = lead.name;
        } else {
            // For personal notes, leadId is not relevant, but we create a unique one
            finalData.leadId = `NOTE-${Date.now()}`;
        }

        onSave({
            leadId: finalData.leadId,
            leadName: finalData.leadName,
            assignedTo: finalData.assignedTo,
            appointmentDate: finalData.appointmentDate,
            appointmentTime: finalData.appointmentTime,
            type: finalData.type
        });
    }

    const availableLeads = leads.filter(l => l.status !== 'Đã chốt' && l.status !== 'Không tiềm năng');
    const availableStaff = staff.filter(s => s.role.includes('ADMISSIONS') || s.role.includes('CEO') || (currentUser && s.id === currentUser.id));


    return (
        <Modal title="Tạo sự kiện hoặc lịch hẹn mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Loại sự kiện</label>
                        <select name="type" value={formData.type} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option value="call">Gọi điện thoại tư vấn</option>
                            <option value="meeting">Hẹn gặp trực tiếp</option>
                            <option value="note">Ghi chú cá nhân</option>
                        </select>
                    </div>

                    {formData.type === 'note' ? (
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Nội dung ghi chú</label>
                            <input name="leadName" value={formData.leadName} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" placeholder="VD: Họp với phòng Nhân sự" />
                        </div>
                    ) : (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Lead (HV Tiềm năng)</label>
                                <select name="leadId" value={formData.leadId} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                                    {availableLeads.length > 0 ? availableLeads.map(l => <option key={l.id} value={l.id}>{l.name} - {l.phone}</option>) : <option disabled>Không có lead phù hợp</option>}
                                </select>
                            </div>
                        </>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Người phụ trách</label>
                        <select name="assignedTo" value={formData.assignedTo} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" disabled={formData.type === 'note'}>
                            {availableStaff.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày hẹn</label>
                        <input type="date" name="appointmentDate" value={formData.appointmentDate} onChange={handleChange} required min={today} className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Giờ hẹn</label>
                        <input type="time" name="appointmentTime" value={formData.appointmentTime} onChange={handleChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Lưu</button>
                </div>
            </form>
        </Modal>
    )
}


