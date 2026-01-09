"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Section } from "./ui-elements";
import { CheckSquare, AlertTriangle, User, Repeat2, Trash2, PlusCircle, Search, ChartBar, Loader2 } from "lucide-react";
import type { ClassForAttendance, AttendanceStatus, User as TUser, ClassInfo, AttendanceRecord } from "@/lib/types";


const TakeAttendanceView = ({ classData, onBack, onSave }: { classData: ClassForAttendance, onBack: () => void, onSave: (classData: ClassForAttendance, records: Record<string, AttendanceStatus>) => void }) => {
    const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>(() => {
        return classData.students.reduce((acc, student) => {
            acc[student.id] = student.attendanceStatus;
            return acc;
        }, {} as Record<string, AttendanceStatus>);
    });

    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        setAttendance(prev => ({ ...prev, [studentId]: status }));
    };

    const handleSave = () => {
        onSave(classData, attendance);
    };

    const statusOptions: AttendanceStatus[] = ['Present', 'Absent', 'Late', 'Excused'];
    const statusClasses: Record<AttendanceStatus, string> = {
        'Present': 'bg-green-100 text-green-800',
        'Absent': 'bg-red-100 text-red-800',
        'Late': 'bg-yellow-100 text-yellow-800',
        'Excused': 'bg-blue-100 text-blue-800',
        'Not Set': 'bg-gray-100 text-gray-800',
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-xl font-bold text-gray-800">{classData.courseName} - {classData.classCode}</h3>
                    <p className="text-sm text-gray-500">Ngày: {new Date(classData.date).toLocaleDateString('vi-VN')} | Thời gian: {classData.time}</p>
                </div>
                <button onClick={onBack} className="text-sm font-semibold text-gray-700 hover:text-black">Quay lại</button>
            </div>
            <div className="space-y-3">
                {classData.students.map(student => (
                    <div key={student.id} className="flex flex-col sm:flex-row items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                        <div className="flex items-center gap-4 mb-2 sm:mb-0">
                            <img src={student.profilePictureUrl} alt={student.name} className="w-10 h-10 rounded-full" />
                            <div>
                                <p className="font-semibold text-gray-900">{student.name}</p>
                                <p className="text-xs text-gray-500 font-mono">{student.id}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {statusOptions.map(status => (
                                <button
                                    key={status}
                                    onClick={() => handleStatusChange(student.id, status)}
                                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border-2 transition-all ${attendance[student.id] === status ? `${statusClasses[status]} border-current` : 'border-transparent text-gray-500 hover:bg-gray-200'}`}
                                >
                                    {status === 'Present' ? 'Có mặt' : status === 'Absent' ? 'Vắng' : status === 'Late' ? 'Đi trễ' : 'Có phép'}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-6 flex justify-end">
                <button onClick={handleSave} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">Lưu Điểm Danh</button>
            </div>
        </div>
    );
};


export const AttendancePage = ({ classesForToday, onUpdateAttendance, currentUser }: { classesForToday: ClassForAttendance[], onUpdateAttendance: (classData: ClassForAttendance, records: Record<string, AttendanceStatus>) => void, currentUser: TUser | null }) => {
    const [selectedClass, setSelectedClass] = useState<ClassForAttendance | null>(null);
    const [selectedTeacher, setSelectedTeacher] = useState('all');
    const isTeacherOrTA = currentUser && (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA'));

    const teachers = useMemo(() => {
        const teacherSet = new Set(classesForToday.map(c => c.teacher));
        return ['all', ...Array.from(teacherSet)];
    }, [classesForToday]);

    const filteredClasses = useMemo(() => {
        if (isTeacherOrTA) return classesForToday;
        if (selectedTeacher === 'all') {
            return classesForToday;
        }
        return classesForToday.filter(c => c.teacher === selectedTeacher);
    }, [classesForToday, selectedTeacher, isTeacherOrTA]);

    const handleSave = (classData: ClassForAttendance, records: Record<string, AttendanceStatus>) => {
        onUpdateAttendance(classData, records);
        setSelectedClass(null); // Quay lại danh sách sau khi lưu
    };

    if (selectedClass) {
        return (
            <Section title="Điểm danh chi tiết" icon={CheckSquare}>
                <TakeAttendanceView
                    classData={selectedClass}
                    onBack={() => setSelectedClass(null)}
                    onSave={handleSave}
                />
            </Section>
        );
    }

    return (
        <Section title="Điểm danh" icon={CheckSquare} actions={
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
                {!isTeacherOrTA && (
                    <div className="w-full sm:w-auto">
                        <label htmlFor="teacher-filter-attendance" className="sr-only">Lọc theo giáo viên</label>
                        <select id="teacher-filter-attendance" value={selectedTeacher} onChange={e => setSelectedTeacher(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md text-sm">
                            <option value="all">Tất cả giáo viên</option>
                            {teachers.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                )}
                <div className="text-sm font-medium text-gray-600 text-center sm:text-right flex-grow">
                    Lớp học hôm nay: {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
            </div>
        }>
            {filteredClasses.length === 0 ? (
                <div className="text-center p-8 text-gray-500">
                    Không có lớp học nào được lên lịch cho hôm nay {selectedTeacher !== 'all' ? `của giáo viên ${selectedTeacher}` : ''}.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredClasses.map(c => (
                        <div key={c.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-lg text-green-800 font-mono">{c.classCode}</h3>
                                        <p className="text-sm text-gray-600">{c.courseName}</p>
                                    </div>
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${c.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {c.status === 'Completed' ? 'Đã điểm danh' : 'Chờ điểm danh'}
                                    </span>
                                </div>
                                <div className="mt-4 space-y-2 text-sm border-t pt-3">
                                    <p><strong className="text-gray-500 font-medium">Thời gian:</strong> {c.time}</p>
                                    <p><strong className="text-gray-500 font-medium">Giáo viên:</strong> {c.teacher}</p>
                                    <p><strong className="text-gray-500 font-medium">Sĩ số:</strong> {c.students.length} học viên</p>
                                </div>
                            </div>
                            <div className="mt-4">
                                <button
                                    onClick={() => setSelectedClass(c)}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                                >
                                    {c.status === 'Completed' ? 'Xem & Sửa' : 'Điểm danh'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </Section>
    );
};

export const AttendanceReportPage = ({ classes, attendanceHistory, currentUser }: { classes: ClassInfo[], attendanceHistory: AttendanceRecord[], currentUser: TUser | null }) => {
    const [isClient, setIsClient] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState('all');
    const isTeacherOrTA = currentUser && (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA'));
    const [selectedMonth, setSelectedMonth] = useState('');

    useEffect(() => {
        setIsClient(true);
        setSelectedMonth(new Date().toISOString().slice(0, 7));
    }, []);

    const teachers = useMemo(() => {
        const teacherSet = new Set(classes.map(c => c.teacher));
        return ['all', ...Array.from(teacherSet)];
    }, [classes]);

    const filteredClasses = useMemo(() => {
        if (!isClient) return [];
        if (isTeacherOrTA) return classes;
        if (selectedTeacher === 'all') {
            return classes;
        }
        return classes.filter(c => c.teacher === selectedTeacher);
    }, [classes, selectedTeacher, isTeacherOrTA, isClient]);

    const [selectedClassCode, setSelectedClassCode] = useState('');

    useEffect(() => {
        if (filteredClasses.length > 0) {
            setSelectedClassCode(filteredClasses[0].classCode);
        }
    }, [filteredClasses]);

    React.useEffect(() => {
        if (isClient && filteredClasses.length > 0) {
            const isCurrentClassVisible = filteredClasses.some(c => c.classCode === selectedClassCode);
            if (!isCurrentClassVisible) {
                setSelectedClassCode(filteredClasses[0].classCode);
            }
        } else if (isClient && filteredClasses.length === 0) {
            setSelectedClassCode('');
        }
    }, [filteredClasses, selectedClassCode, isClient]);

    const reportData = useMemo(() => {
        if (!selectedClassCode || !selectedMonth || !isClient) return [];

        const targetClass = classes.find(c => c.classCode === selectedClassCode);
        if (!targetClass) return [];

        return targetClass.students.map(student => {
            const studentRecords = attendanceHistory.filter(record =>
                record.studentId === student.id &&
                record.classCode === selectedClassCode &&
                record.date.startsWith(selectedMonth)
            );

            const summary = studentRecords.reduce((acc, record) => {
                acc[record.status] = (acc[record.status] || 0) + 1;
                return acc;
            }, {} as Record<AttendanceStatus, number>);

            return {
                ...student,
                total: studentRecords.length,
                present: summary['Present'] || 0,
                absent: summary['Absent'] || 0,
                late: summary['Late'] || 0,
                excused: summary['Excused'] || 0,
            };
        });
    }, [selectedClassCode, selectedMonth, classes, attendanceHistory, isClient]);

    const overallRate = useMemo(() => {
        if (!isClient) return 'N/A';
        const totalPresent = reportData.reduce((sum, s) => sum + s.present, 0);
        const totalSessions = reportData.reduce((sum, s) => sum + s.total, 0);
        return totalSessions > 0 ? ((totalPresent / totalSessions) * 100).toFixed(1) : 'N/A';
    }, [reportData, isClient]);

    if (!isClient) {
        return (
            <Section title="Báo cáo chuyên cần" icon={ChartBar}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        )
    }

    return (
        <Section title="Báo cáo chuyên cần" icon={ChartBar}>
            <div className="flex flex-col md:grid md:grid-cols-3 gap-4 mb-6 p-4 bg-white rounded-xl border border-gray-200">
                {!isTeacherOrTA && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo giáo viên</label>
                        <select value={selectedTeacher} onChange={e => setSelectedTeacher(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md">
                            <option value="all">Tất cả giáo viên</option>
                            {teachers.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                )}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chọn lớp</label>
                    <select value={selectedClassCode} onChange={e => setSelectedClassCode(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" disabled={filteredClasses.length === 0}>
                        {filteredClasses.length > 0 ?
                            filteredClasses.map(c => <option key={c.classCode} value={c.classCode}>{c.classCode} - {c.courseName}</option>) :
                            <option>Không có lớp để chọn</option>
                        }
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Chọn tháng</label>
                    <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" />
                </div>
                <div className="md:col-span-3 bg-green-50 p-3 rounded-lg flex flex-col justify-center items-center mt-2">
                    <p className="text-sm font-medium text-green-800">Tỷ lệ chuyên cần chung</p>
                    <p className="text-3xl font-bold text-green-700 mt-1">{overallRate}%</p>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Học viên</th>
                            <th scope="col" className="px-6 py-3 text-center">Tổng số buổi</th>
                            <th scope="col" className="px-6 py-3 text-center text-green-600">Có mặt</th>
                            <th scope="col" className="px-6 py-3 text-center text-red-600">Vắng</th>
                            <th scope="col" className="px-6 py-3 text-center text-yellow-600">Đi trễ</th>
                            <th scope="col" className="px-6 py-3 text-center text-blue-600">Xin phép</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reportData.length > 0 ? reportData.map(student => (
                            <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={student.profilePictureUrl} alt={student.name} className="w-8 h-8 rounded-full" />
                                        <div>
                                            <p className="font-medium text-gray-900">{student.name}</p>
                                            <p className="text-xs text-gray-500 font-mono">{student.id}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center font-semibold">{student.total}</td>
                                <td className="px-6 py-4 text-center font-semibold text-green-600">{student.present}</td>
                                <td className="px-6 py-4 text-center font-semibold text-red-600">{student.absent}</td>
                                <td className="px-6 py-4 text-center font-semibold text-yellow-600">{student.late}</td>
                                <td className="px-6 py-4 text-center font-semibold text-blue-600">{student.excused}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={6} className="text-center py-8 text-gray-500">
                                    Không có dữ liệu điểm danh cho lựa chọn này.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Section>
    );
};
