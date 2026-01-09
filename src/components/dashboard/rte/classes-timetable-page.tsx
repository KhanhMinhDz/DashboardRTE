"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
    Search,
    PlusCircle,
    AlertTriangle,
    Repeat2,
    Trash2,
    Edit,
    UserCircle,
    User,
    Users,
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Dot
} from "lucide-react";
import { Modal, Section } from "./ui-elements";
import { ScheduleParser } from "@/lib/utils";
import type {
    ClassInfo,
    Course,
    User as TUser,
    Student,
    WaitingListEntry,
} from "@/lib/types";
import { hasPermissions } from "@/lib/utils";

const WeeklyTimetableView = ({ classes }: { classes: ClassInfo[] }) => {
    const [currentDate, setCurrentDate] = useState<Date | null>(null);

    useEffect(() => {
        setCurrentDate(new Date());
    }, []);

    const weekDays = useMemo(() => {
        if (!currentDate) return [];
        const startOfWeek = new Date(currentDate);
        const day = startOfWeek.getDay();
        const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
        startOfWeek.setDate(diff);

        return Array.from({ length: 7 }).map((_, i) => {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            return d;
        });
    }, [currentDate]);

    const scheduleByDay = useMemo(() => {
        const scheduleMap = new Map<number, any[]>();
        classes.forEach(cls => {
            const parsed = ScheduleParser.parse(cls.schedule);
            if (parsed) {
                parsed.days.forEach(dayIndex => {
                    if (!scheduleMap.has(dayIndex)) scheduleMap.set(dayIndex, []);
                    scheduleMap.get(dayIndex)?.push(cls);
                });
            }
        });
        return scheduleMap;
    }, [classes]);

    const changeWeek = (amount: number) => {
        setCurrentDate(prev => {
            if (!prev) return null;
            const newDate = new Date(prev);
            newDate.setDate(prev.getDate() + amount * 7);
            return newDate;
        });
    };

    if (!currentDate) {
        return <div className="bg-gray-200 animate-pulse h-[300px] rounded-xl"></div>;
    }

    return (
        <div className="bg-white p-4 rounded-xl border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeWeek(-1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronLeft /></button>
                <h3 className="font-semibold text-lg text-gray-800">
                    Tuần: {weekDays[0].toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} - {weekDays[6].toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </h3>
                <button onClick={() => changeWeek(1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronRight /></button>
            </div>
            <div className="grid grid-cols-7 gap-2">
                {weekDays.map(day => (
                    <div key={day.toISOString()} className="bg-gray-50 p-2 rounded-lg min-h-[200px]">
                        <h4 className="font-bold text-center text-gray-700">{day.toLocaleDateString('vi-VN', { weekday: 'short' })}</h4>
                        <p className="text-center text-sm text-gray-500 mb-2">{day.toLocaleDateString('vi-VN', { day: '2-digit' })}</p>
                        <div className="space-y-2">
                            {(scheduleByDay.get(day.getDay()) || []).sort((a, b) => (ScheduleParser.parse(a.schedule)?.timeRange.start || 0) - (ScheduleParser.parse(b.schedule)?.timeRange.start || 0)).map((cls: any) => (
                                <div key={cls.classCode} className="bg-green-100 text-green-900 p-2 rounded-md shadow-sm text-xs">
                                    <p className="font-bold">{ScheduleParser.parse(cls.schedule)?.timeRange ? `${Math.floor((ScheduleParser.parse(cls.schedule)?.timeRange.start || 0) / 60)}:${((ScheduleParser.parse(cls.schedule)?.timeRange.start || 0) % 60).toString().padStart(2, '0')}` : ''}</p>
                                    <p>{cls.classCode}</p>
                                    <p className="text-green-700">{cls.teacher}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const MonthlyTimetableView = ({ classes }: { classes: ClassInfo[] }) => {
    const [currentDate, setCurrentDate] = useState<Date | null>(null);
    const [today, setToday] = useState<Date | null>(null);

    useEffect(() => {
        setCurrentDate(new Date());
        setToday(new Date());
    }, []);

    const { daysInMonth, firstDayOfMonth } = useMemo(() => {
        if (!currentDate) return { daysInMonth: 0, firstDayOfMonth: null };
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        return {
            daysInMonth: new Date(year, month + 1, 0).getDate(),
            firstDayOfMonth: new Date(year, month, 1)
        };
    }, [currentDate]);

    const calendarGrid = useMemo(() => {
        if (!firstDayOfMonth || !currentDate) return [];
        const grid: (Date | null)[] = [];
        const startingDay = firstDayOfMonth.getDay() === 0 ? 6 : firstDayOfMonth.getDay() - 1;
        for (let i = 0; i < startingDay; i++) grid.push(null);
        for (let i = 1; i <= daysInMonth; i++) grid.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
        return grid;
    }, [daysInMonth, firstDayOfMonth, currentDate]);

    const scheduleByDay = useMemo(() => {
        const scheduleMap = new Map<number, any[]>();
        classes.forEach(cls => {
            const parsed = ScheduleParser.parse(cls.schedule);
            if (parsed) {
                parsed.days.forEach(dayIndex => {
                    if (!scheduleMap.has(dayIndex)) scheduleMap.set(dayIndex, []);
                    scheduleMap.get(dayIndex)?.push(cls);
                });
            }
        });
        return scheduleMap;
    }, [classes]);

    const changeMonth = (amount: number) => {
        setCurrentDate(prev => {
            if (!prev) return null;
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() + amount);
            return newDate;
        });
    };

    if (!currentDate || !today) {
        return <div className="bg-gray-200 animate-pulse h-[400px] rounded-xl"></div>;
    }

    return (
        <div className="bg-white p-4 rounded-xl border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronLeft /></button>
                <h3 className="font-semibold text-lg text-gray-800">
                    {currentDate.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}
                </h3>
                <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronRight /></button>
            </div>
            <div className="grid grid-cols-7 text-center font-bold text-sm text-gray-600 mb-2">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarGrid.map((day, index) => {
                    const isToday = day && day.toDateString() === today.toDateString();
                    return (
                        <div key={index} className={`border rounded-lg p-1.5 h-28 overflow-y-auto text-xs ${day ? 'bg-gray-50' : 'bg-gray-100'}`}>
                            {day && (
                                <>
                                    <span className={`flex items-center justify-center w-6 h-6 rounded-full ${isToday ? 'bg-green-600 text-white font-bold' : ''}`}>
                                        {day.getDate()}
                                    </span>
                                    <div className="mt-1 space-y-1">
                                        {(scheduleByDay.get(day.getDay()) || []).map((cls: any) => (
                                            <div key={cls.classCode} className="flex items-center gap-1 p-1 bg-green-100 rounded">
                                                <Dot className="text-green-600 flex-shrink-0" size={16} />
                                                <p className="truncate text-green-900">{cls.classCode}</p>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const ClassAddModal = ({ onClose, onSave, courses, staff, students, waitingList, allClasses }: {
    onClose: () => void,
    onSave: (newClassData: Omit<ClassInfo, 'classCode' | 'status'>, addedStudentIds: string[]) => void,
    courses: Course[],
    staff: TUser[],
    students: Student[],
    waitingList: WaitingListEntry[],
    allClasses: ClassInfo[]
}) => {
    const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');
    const [selectedTeacherName, setSelectedTeacherName] = useState('');
    const [selectedTaName, setSelectedTaName] = useState('');
    const [maxStudents, setMaxStudents] = useState(15);
    const [schedule, setSchedule] = useState('');
    const [scheduleConflict, setScheduleConflict] = useState<string | null>(null);
    const [zaloGroupUrl, setZaloGroupUrl] = useState('');

    const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());

    const teachers = useMemo(() => staff.filter(s => s.role.includes('TEACHER') || s.role.includes('ACADEMIC')), [staff]);
    const tas = useMemo(() => staff.filter(s => s.role.includes('TA')), [staff]);

    // States for new UI
    const [selectedDays, setSelectedDays] = useState(new Set<number>());
    const [startTime, setStartTime] = useState('17:30');
    const [endTime, setEndTime] = useState('19:00');

    const weekDaysOrder = [{ name: 'T2', index: 1 }, { name: 'T3', index: 2 }, { name: 'T4', index: 3 }, { name: 'T5', index: 4 }, { name: 'T6', index: 5 }, { name: 'T7', index: 6 }, { name: 'CN', index: 0 },];

    const handleDayToggle = (dayIndex: number) => {
        setSelectedDays(prev => {
            const newSet = new Set(prev);
            if (newSet.has(dayIndex)) {
                newSet.delete(dayIndex);
            } else {
                newSet.add(dayIndex);
            }
            return newSet;
        });
    };

    const waitingListForCourse = useMemo(() => {
        return waitingList
            .filter(entry => entry.courseId === selectedCourseId)
            .map(entry => students.find(s => s.id === entry.studentId))
            .filter((s): s is Student => s !== undefined);
    }, [selectedCourseId, waitingList, students]);

    useEffect(() => {
        if (selectedDays.size > 0 && startTime && endTime) {
            const daySorter = (a: number, b: number) => (a === 0 ? 7 : a) - (b === 0 ? 7 : b);
            const sortedDays = Array.from(selectedDays).sort(daySorter);

            const dayNames = sortedDays.map(dayIndex =>
                Object.keys(ScheduleParser.dayMap).find(key => ScheduleParser.dayMap[key as keyof typeof ScheduleParser.dayMap] === dayIndex)
            );
            setSchedule(`${dayNames.join(', ')}, ${startTime}-${endTime}`);
        } else {
            setSchedule('');
        }
    }, [selectedDays, startTime, endTime]);

    useEffect(() => {
        if ((!selectedTeacherName && !selectedTaName) || !schedule) {
            setScheduleConflict(null);
            return;
        }

        const newSchedule = ScheduleParser.parse(schedule);
        if (!newSchedule) {
            setScheduleConflict(schedule ? "Định dạng lịch học không hợp lệ. Ví dụ: T2, T4, 18:00-19:30" : null);
            return;
        }

        const findConflict = (personName: string, personRole: 'Giáo viên' | 'Trợ giảng', classes: ClassInfo[]) => {
            if (!personName) return null;

            const personClasses = classes.filter(c => c.teacher === personName || c.ta === personName);

            for (const existingClass of personClasses) {
                const existingSchedule = ScheduleParser.parse(existingClass.schedule);
                if (!existingSchedule || !existingSchedule.timeRange) continue;

                const commonDays = newSchedule.days.filter(day => existingSchedule.days.includes(day));
                if (commonDays.length > 0) {
                    const newStart = newSchedule.timeRange.start;
                    const newEnd = newSchedule.timeRange.end;
                    const existingStart = existingSchedule.timeRange.start;
                    const existingEnd = existingSchedule.timeRange.end;

                    if (newStart < existingEnd && newEnd > existingStart) {
                        const conflictDayString = commonDays.map(d => Object.keys(ScheduleParser.dayMap).find(key => ScheduleParser.dayMap[key as keyof typeof ScheduleParser.dayMap] === d)).join(', ');
                        return `${personRole} bị trùng lịch với lớp ${existingClass.classCode} vào ${conflictDayString}.`;
                    }
                }
            }
            return null;
        };

        const teacherConflict = findConflict(selectedTeacherName, 'Giáo viên', allClasses);
        const taConflict = findConflict(selectedTaName, 'Trợ giảng', allClasses);

        const conflictMessages = [teacherConflict, taConflict].filter(Boolean);

        if (conflictMessages.length > 0) {
            setScheduleConflict(conflictMessages.join(' '));
        } else {
            setScheduleConflict(null);
        }
    }, [selectedTeacherName, selectedTaName, schedule, allClasses]);

    const handleStudentSelect = (studentId: string) => {
        setSelectedStudentIds(prev => {
            const newSet = new Set(prev);
            if (newSet.has(studentId)) {
                newSet.delete(studentId);
            } else {
                if (newSet.size < maxStudents) {
                    newSet.add(studentId);
                } else {
                    alert(`Không thể thêm quá ${maxStudents} học viên.`);
                }
            }
            return newSet;
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const selectedCourse = courses.find(c => c.id === selectedCourseId);
        if (!selectedCourse || !selectedTeacherName || !schedule) {
            alert("Vui lòng điền đầy đủ thông tin Lịch học, Khóa học và Giáo viên.");
            return;
        }

        const newClassData = {
            courseName: selectedCourse.name,
            teacher: selectedTeacherName,
            ta: selectedTaName,
            schedule,
            maxStudents,
            students: students.filter(s => selectedStudentIds.has(s.id)),
            zaloGroupUrl,
        };

        onSave(newClassData, Array.from(selectedStudentIds));
        onClose();
    };

    return (
        <Modal title="Tạo Lớp học mới" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Chọn Khóa học</label>
                        <select value={selectedCourseId} onChange={e => setSelectedCourseId(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md">
                            {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Giáo viên</label>
                        <select value={selectedTeacherName} onChange={e => setSelectedTeacherName(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md">
                            <option value="">Chọn giáo viên</option>
                            {teachers.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Trợ giảng (nếu có)</label>
                        <select value={selectedTaName} onChange={e => setSelectedTaName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md">
                            <option value="">Không có</option>
                            {tas.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-2 lg:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Chọn các ngày trong tuần</label>
                        <div className="flex flex-wrap gap-2">
                            {weekDaysOrder.map(({ name, index }) => (
                                <button type="button" key={index} onClick={() => handleDayToggle(index)} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border-2 transition-all ${selectedDays.has(index) ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300 hover:border-green-500'}`}>
                                    {name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Giờ bắt đầu</label>
                        <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Giờ kết thúc</label>
                        <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>

                    <div className="lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Sĩ số tối đa</label>
                        <input type="number" value={maxStudents} onChange={e => setMaxStudents(parseInt(e.target.value))} required className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    {scheduleConflict && (
                        <div className="md:col-span-2 lg:col-span-3 -mt-2">
                            <p className="text-sm text-red-600 flex items-center gap-2"><AlertTriangle size={14} /> {scheduleConflict}</p>
                        </div>
                    )}
                    <div className="md:col-span-2 lg:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Link nhóm Zalo (nếu có)</label>
                        <input type="url" value={zaloGroupUrl} onChange={e => setZaloGroupUrl(e.target.value)} placeholder="https://zalo.me/g/..." className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>

                <div className="border-t pt-4">
                    <h4 className="font-semibold text-gray-800">Thêm học viên từ danh sách chờ</h4>
                    <p className="text-sm text-gray-500 mb-2">Đã chọn: {selectedStudentIds.size}/{maxStudents} học viên.</p>
                    <div className="max-h-48 overflow-y-auto pr-2 space-y-2">
                        {waitingListForCourse.length > 0 ? (
                            waitingListForCourse.map(student => (
                                <div
                                    key={student.id}
                                    onClick={() => handleStudentSelect(student.id)}
                                    className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer border-2 ${selectedStudentIds.has(student.id) ? 'bg-green-100 border-green-400' : 'bg-gray-50 border-transparent hover:bg-gray-100'}`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedStudentIds.has(student.id)}
                                        readOnly
                                        className="h-4 w-4 rounded text-green-600 focus:ring-green-500 border-gray-300"
                                    />
                                    <img src={student.profilePictureUrl} alt={student.name} className="w-8 h-8 rounded-full" />
                                    <div>
                                        <p className="font-medium text-sm text-gray-800">{student.name}</p>
                                        <p className="text-xs text-gray-500 font-mono">{student.id}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-sm text-gray-500 py-4">Không có học viên nào trong danh sách chờ cho khóa học này.</p>
                        )}
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Hủy</button>
                    <button type="submit" disabled={!!scheduleConflict} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed">Tạo Lớp</button>
                </div>
            </form>
        </Modal>
    );
};

export const ClassEditModal = ({ classInfo, onClose, onSave, staff, allClasses }: {
    classInfo: ClassInfo,
    onClose: () => void,
    onSave: (updatedClass: ClassInfo) => void,
    staff: TUser[],
    allClasses: ClassInfo[]
}) => {
    const [formData, setFormData] = useState(classInfo);
    const [scheduleConflict, setScheduleConflict] = useState<string | null>(null);
    const [selectedDays, setSelectedDays] = useState(new Set<number>());
    const [startTime, setStartTime] = useState('00:00');
    const [endTime, setEndTime] = useState('00:00');

    const teachers = useMemo(() => staff.filter(s => s.role.includes('TEACHER') || s.role.includes('ACADEMIC')), [staff]);
    const tas = useMemo(() => staff.filter(s => s.role.includes('TA')), [staff]);
    const weekDaysOrder = useMemo(() => [{ name: 'T2', index: 1 }, { name: 'T3', index: 2 }, { name: 'T4', index: 3 }, { name: 'T5', index: 4 }, { name: 'T6', index: 5 }, { name: 'T7', index: 6 }, { name: 'CN', index: 0 },], []);

    const formatTime = (totalMinutes: number) => {
        const hours = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
        const minutes = (totalMinutes % 60).toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    useEffect(() => {
        const parsed = ScheduleParser.parse(classInfo.schedule);
        if (parsed) {
            setSelectedDays(new Set(parsed.days));
            if (parsed.timeRange) {
                setStartTime(formatTime(parsed.timeRange.start));
                setEndTime(formatTime(parsed.timeRange.end));
            }
        }
    }, [classInfo]);

    const handleDayToggle = (dayIndex: number) => {
        setSelectedDays(prev => {
            const newSet = new Set(prev);
            if (newSet.has(dayIndex)) newSet.delete(dayIndex);
            else newSet.add(dayIndex);
            return newSet;
        });
    };

    useEffect(() => {
        if (selectedDays.size > 0 && startTime && endTime) {
            const daySorter = (a: number, b: number) => (a === 0 ? 7 : a) - (b === 0 ? 7 : b);
            const sortedDays = Array.from(selectedDays).sort(daySorter);
            const dayNames = sortedDays.map(dayIndex => weekDaysOrder.find(d => d.index === dayIndex)?.name);
            const newScheduleString = `${dayNames.join(', ')}, ${startTime}-${endTime}`;
            setFormData(prev => ({ ...prev, schedule: newScheduleString }));
        } else {
            setFormData(prev => ({ ...prev, schedule: '' }));
        }
    }, [selectedDays, startTime, endTime, weekDaysOrder]);

    useEffect(() => {
        const { teacher, ta, schedule } = formData;
        if ((!teacher && !ta) || !schedule) {
            setScheduleConflict(null);
            return;
        }

        const newSchedule = ScheduleParser.parse(schedule);
        if (!newSchedule) {
            setScheduleConflict(schedule ? "Định dạng lịch không hợp lệ." : null);
            return;
        }

        const findConflict = (personName: string, personRole: 'Giáo viên' | 'Trợ giảng', classes: ClassInfo[]) => {
            if (!personName) return null;
            const personClasses = classes.filter(c => (c.teacher === personName || c.ta === personName) && c.classCode !== classInfo.classCode);

            for (const existingClass of personClasses) {
                const existingSchedule = ScheduleParser.parse(existingClass.schedule);
                if (!existingSchedule?.timeRange) continue;
                const commonDays = newSchedule.days.filter(day => existingSchedule.days.includes(day));
                if (commonDays.length > 0) {
                    const newStart = newSchedule.timeRange.start; const newEnd = newSchedule.timeRange.end;
                    const existingStart = existingSchedule.timeRange.start; const existingEnd = existingSchedule.timeRange.end;
                    if (newStart < existingEnd && newEnd > existingStart) {
                        return `${personRole} bị trùng lịch với lớp ${existingClass.classCode}.`;
                    }
                }
            }
            return null;
        };

        const teacherConflict = findConflict(teacher, 'Giáo viên', allClasses);
        const taConflict = findConflict(ta || '', 'Trợ giảng', allClasses);
        const conflictMessages = [teacherConflict, taConflict].filter(Boolean);
        setScheduleConflict(conflictMessages.length > 0 ? conflictMessages.join(' ') : null);
    }, [formData.teacher, formData.ta, formData.schedule, allClasses, classInfo.classCode]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'maxStudents' ? parseInt(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        onClose();
    };

    return (
        <Modal title={`Sửa TKB: ${classInfo.classCode}`} onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Giáo viên</label>
                        <select name="teacher" value={formData.teacher} onChange={handleChange} required className="w-full p-2 border border-gray-300 rounded-md">
                            {teachers.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Trợ giảng</label>
                        <select name="ta" value={formData.ta} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md">
                            <option value="">Không có</option>
                            {tas.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Sĩ số tối đa</label>
                        <input type="number" name="maxStudents" value={formData.maxStudents} onChange={handleChange} required className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div className="md:col-span-2 lg:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Các ngày trong tuần</label>
                        <div className="flex flex-wrap gap-2">
                            {weekDaysOrder.map(({ name, index }) => (
                                <button type="button" key={index} onClick={() => handleDayToggle(index)} className={`px-3 py-1.5 text-sm font-semibold rounded-lg border-2 ${selectedDays.has(index) ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-700 border-gray-300'}`}>
                                    {name}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Giờ bắt đầu</label>
                        <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Giờ kết thúc</label>
                        <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                    {scheduleConflict && (
                        <div className="md:col-span-2 lg:col-span-3">
                            <p className="text-sm text-red-600 flex items-center gap-2"><AlertTriangle size={14} /> {scheduleConflict}</p>
                        </div>
                    )}
                    <div className="md:col-span-2 lg:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Link nhóm Zalo</label>
                        <input type="url" name="zaloGroupUrl" value={formData.zaloGroupUrl || ''} onChange={handleChange} placeholder="https://zalo.me/g/..." className="w-full p-2 border border-gray-300 rounded-md" />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-semibold">Hủy</button>
                    <button type="submit" disabled={!!scheduleConflict} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:bg-gray-400">
                        <CheckCircle2 size={16} />
                        Lưu thay đổi
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export const ClassDetailModal = ({ classInfo, allStudents, onClose, onAddStudent, onRemoveStudent, onStartTransfer }: {
    classInfo: ClassInfo,
    allStudents: Student[],
    onClose: () => void,
    onAddStudent: (classCode: string, studentId: string) => void,
    onRemoveStudent: (classCode: string, studentId: string) => void,
    onStartTransfer: (student: Student, fromClass: ClassInfo) => void,
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const availableStudents = useMemo(() => {
        if (!allStudents) return [];
        const studentIdsInClass = new Set(classInfo.students.map(s => s.id));
        return allStudents.filter(s => !studentIdsInClass.has(s.id));
    }, [allStudents, classInfo.students]);

    const filteredStudents = useMemo(() => {
        return availableStudents.filter(s =>
            s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, availableStudents]);

    return (
        <Modal title={`Quản lý lớp: ${classInfo.classCode}`} onClose={onClose}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 max-h-[70vh]">
                {/* Current Students */}
                <div className="flex flex-col">
                    <h4 className="font-semibold text-gray-800 border-b pb-2 mb-3 flex-shrink-0">Danh sách học viên ({classInfo.students.length}/{classInfo.maxStudents})</h4>
                    <div className="space-y-2 pr-2 overflow-y-auto flex-grow">
                        {classInfo.students.length > 0 ? classInfo.students.map(student => (
                            <div key={student.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <img src={student.profilePictureUrl} alt={student.name} className="w-8 h-8 rounded-full" />
                                    <div>
                                        <p className="font-medium text-sm text-gray-800">{student.name}</p>
                                        <p className="text-xs text-gray-500 font-mono">{student.id}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button onClick={() => onStartTransfer(student, classInfo)} className="p-1.5 text-blue-500 hover:bg-blue-100 rounded-full" title="Chuyển lớp">
                                        <Repeat2 size={16} />
                                    </button>
                                    <button onClick={() => onRemoveStudent(classInfo.classCode, student.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-full" title="Xóa khỏi lớp">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <p className="text-sm text-center text-gray-500 py-6">Chưa có học viên nào trong lớp.</p>
                        )}
                    </div>
                </div>
                {/* Add Students */}
                <div className="flex flex-col">
                    <h4 className="font-semibold text-gray-800 border-b pb-2 mb-3 flex-shrink-0">Thêm học viên</h4>
                    <div className="relative mb-3 flex-shrink-0">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Tìm kiếm theo tên hoặc mã HV..."
                            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg"
                        />
                    </div>
                    <div className="space-y-2 pr-2 overflow-y-auto flex-grow">
                        {filteredStudents.map(student => (
                            <div key={student.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <img src={student.profilePictureUrl} alt={student.name} className="w-8 h-8 rounded-full" />
                                    <div>
                                        <p className="font-medium text-sm text-gray-800">{student.name}</p>
                                        <p className="text-xs text-gray-500 font-mono">{student.id}</p>
                                    </div>
                                </div>
                                <button onClick={() => onAddStudent(classInfo.classCode, student.id)} disabled={classInfo.students.length >= classInfo.maxStudents} className="p-1.5 text-green-600 hover:bg-green-100 rounded-full disabled:text-gray-400 disabled:hover:bg-transparent disabled:cursor-not-allowed"><PlusCircle size={16} /></button>
                            </div>
                        ))}
                        {filteredStudents.length === 0 && <p className="text-sm text-center text-gray-500 py-4">Không tìm thấy học viên phù hợp.</p>}
                    </div>
                </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button onClick={onClose} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Hoàn tất</button>
            </div>
        </Modal>
    );
};

export const ClassTransferModal = ({ student, fromClass, allClasses, onClose, onConfirmTransfer }: {
    student: Student,
    fromClass: ClassInfo,
    allClasses: ClassInfo[],
    onClose: () => void,
    onConfirmTransfer: (studentId: string, fromClassCode: string, toClassCode: string) => void,
}) => {
    const availableClasses = useMemo(() =>
        allClasses.filter(c =>
            c.classCode !== fromClass.classCode &&
            c.students.length < c.maxStudents
        ), [allClasses, fromClass]);

    const [toClassCode, setToClassCode] = useState(availableClasses[0]?.classCode || '');

    const handleConfirm = () => {
        if (!toClassCode) {
            alert("Vui lòng chọn lớp để chuyển đến.");
            return;
        }
        onConfirmTransfer(student.id, fromClass.classCode, toClassCode);
    };

    return (
        <Modal title="Chuyển lớp cho học viên" onClose={onClose}>
            <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg border">
                    <p className="text-sm text-gray-600">Học viên</p>
                    <p className="font-semibold text-lg text-gray-800">{student.name}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-sm text-gray-600">Từ lớp</p>
                        <p className="font-semibold text-lg text-yellow-800">{fromClass.classCode}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-sm text-gray-600">Đến lớp</p>
                        <select
                            value={toClassCode}
                            onChange={e => setToClassCode(e.target.value)}
                            className="w-full mt-1 p-2 border border-gray-300 rounded-md bg-white font-semibold text-lg text-green-800"
                        >
                            {availableClasses.length > 0 ?
                                availableClasses.map(c => <option key={c.classCode} value={c.classCode}>{c.classCode} - {c.courseName}</option>) :
                                <option value="">Không có lớp phù hợp</option>
                            }
                        </select>
                    </div>
                </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-semibold">Hủy</button>
                <button
                    onClick={handleConfirm}
                    disabled={!toClassCode}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:bg-gray-400"
                >
                    <Repeat2 size={16} />
                    Xác nhận chuyển
                </button>
            </div>
        </Modal>
    );
};

const ClassCard = ({ classInfo, onManage, onEdit }: { classInfo: ClassInfo, onManage: (classInfo: ClassInfo) => void, onEdit: (classInfo: ClassInfo) => void }) => (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col">
        <div className="flex-grow">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg text-green-800 font-mono">{classInfo.classCode}</h3>
                    <p className="text-sm text-gray-600">{classInfo.courseName}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${classInfo.status === 'Đang diễn ra' ? 'bg-blue-100 text-blue-800' :
                        classInfo.status === 'Sắp khai giảng' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                    }`}>{classInfo.status}</span>
            </div>
            <div className="mt-4 space-y-2 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                    <UserCircle size={16} className="text-gray-500" />
                    <span><strong>GV:</strong> {classInfo.teacher}</span>
                </div>
                {classInfo.ta && (
                    <div className="flex items-center gap-2">
                        <User size={16} className="text-gray-500" />
                        <span><strong>TA:</strong> {classInfo.ta}</span>
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <CalendarDays size={16} className="text-gray-500" />
                    <span>{classInfo.schedule}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Users size={16} className="text-gray-500" />
                    <span>{classInfo.students.length}/{classInfo.maxStudents} học viên</span>
                </div>
            </div>
        </div>
        <div className="mt-4 flex items-center justify-end gap-2 border-t pt-4">
            <button onClick={() => onManage(classInfo)} className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">Quản lý lớp</button>
            <button onClick={() => onEdit(classInfo)} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700">
                <Edit size={12} />
                Sửa TKB
            </button>
        </div>
    </div>
);

export const ClassesAndTimetablePage = ({ classes, courses, staff, onAddClass, students, waitingList, onManageClass, onEditClass, allClasses, currentUser }: {
    classes: ClassInfo[],
    courses: Course[],
    staff: TUser[],
    onAddClass: (newClassData: Omit<ClassInfo, 'classCode' | 'status'>, addedStudentIds: string[]) => void,
    students: Student[],
    waitingList: WaitingListEntry[],
    onManageClass: (classInfo: ClassInfo) => void,
    onEditClass: (classInfo: ClassInfo) => void,
    allClasses: ClassInfo[],
    currentUser: TUser | null
}) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [view, setView] = useState('list'); // 'list', 'week', 'month'

    return (
        <Section title="Lớp học & Thời khóa biểu" icon={Users} actions={
            <div className="flex items-center gap-4">
                <div className="flex items-center p-1 bg-gray-200 rounded-lg">
                    <button onClick={() => setView('list')} className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all ${view === 'list' ? 'bg-white shadow text-green-800' : 'text-gray-600 hover:bg-white/50'}`}>Danh sách</button>
                    <button onClick={() => setView('week')} className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all ${view === 'week' ? 'bg-white shadow text-green-800' : 'text-gray-600 hover:bg-white/50'}`}>Lịch Tuần</button>
                    <button onClick={() => setView('month')} className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all ${view === 'month' ? 'bg-white shadow text-green-800' : 'text-gray-600 hover:bg-white/50'}`}>Lịch Tháng</button>
                </div>
                {hasPermissions(currentUser, ['EDIT_CLASS']) && (
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                        <PlusCircle size={16} />
                        Tạo Lớp học mới
                    </button>
                )}
            </div>
        }>
            {view === 'list' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {classes.map(c => <ClassCard key={c.classCode} classInfo={c} onManage={onManageClass} onEdit={onEditClass} />)}
                </div>
            )}
            {view === 'week' && <WeeklyTimetableView classes={classes} />}
            {view === 'month' && <MonthlyTimetableView classes={classes} />}

            {isModalOpen && (
                <ClassAddModal
                    onClose={() => setIsModalOpen(false)}
                    onSave={onAddClass}
                    courses={courses}
                    staff={staff}
                    students={students}
                    waitingList={waitingList}
                    allClasses={allClasses}
                />
            )}
        </Section>
    );
}
