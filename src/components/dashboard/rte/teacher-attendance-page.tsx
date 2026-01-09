
"use client";
import React, { useMemo, useState, useEffect } from "react";
import { Check, X, Clock, Loader2, ClipboardCheck } from "lucide-react";
import { Section } from "./ui-elements";
import type { ClassInfo, User, StaffAttendanceRecord } from "@/lib/types";
import { ScheduleParser } from "@/lib/utils";

export const TeacherAttendancePage = ({ classes, staff, attendanceRecords, onUpdateAttendance, currentUser }: { classes: ClassInfo[], staff: User[], attendanceRecords: StaffAttendanceRecord[], onUpdateAttendance: (sessionId: string, status: 'PRESENT' | 'ABSENT') => void, currentUser: User | null }) => {
    const [selectedDate, setSelectedDate] = useState('');
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setSelectedDate(new Date().toISOString().split('T')[0]);
        setIsClient(true);
    }, []);

    const sessionsForSelectedDate = useMemo(() => {
        if (!isClient) return [];
        const today = new Date(selectedDate);
        const dayOfWeek = today.getDay(); // Sunday - 0, Monday - 1...

        let allSessions = classes
            .filter(cls => {
                const parsedSchedule = ScheduleParser.parse(cls.schedule);
                return parsedSchedule && parsedSchedule.days.includes(dayOfWeek);
            })
            .flatMap(cls => {
                const sessionTimeMatch = cls.schedule.match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/);
                const sessionTime = sessionTimeMatch ? sessionTimeMatch[0] : 'N/A';

                const teacher = staff.find(s => s.name === cls.teacher);
                const ta = staff.find(s => s.name === cls.ta);

                const teacherSession = teacher ? {
                    sessionId: `${selectedDate}-${cls.classCode}-${teacher.id}`,
                    classCode: cls.classCode,
                    courseName: cls.courseName,
                    sessionTime: sessionTime,
                    personName: cls.teacher,
                    personId: teacher.id,
                    role: 'Giáo viên',
                } : null;
                const taSession = (cls.ta && ta) ? {
                    sessionId: `${selectedDate}-${cls.classCode}-${ta.id}`,
                    classCode: cls.classCode,
                    courseName: cls.courseName,
                    sessionTime: sessionTime,
                    personName: cls.ta,
                    personId: ta.id,
                    role: 'Trợ giảng',
                } : null;

                return [teacherSession, taSession].filter((s): s is NonNullable<typeof s> => s !== null);
            })
            .map(session => {
                const record = attendanceRecords.find(r => r.sessionId === session.sessionId);
                return { ...session, status: record ? record.status : 'PENDING' as 'PENDING' | 'PRESENT' | 'ABSENT' };
            })
            .sort((a,b) => a.sessionTime.localeCompare(b.sessionTime));

        if (currentUser && (Array.isArray(currentUser.role) && (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA')))) {
            return allSessions.filter(session => session.personId === currentUser.id);
        }

        return allSessions;

    }, [selectedDate, classes, attendanceRecords, staff, currentUser, isClient]);

    const getStatusBadge = (status: StaffAttendanceRecord['status']) => {
        switch (status) {
            case 'PRESENT':
                return <span className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800"><Check size={14}/> Đã dạy</span>;
            case 'ABSENT':
                return <span className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800"><X size={14}/> Vắng</span>;
            case 'PENDING':
            default:
                return <span className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800"><Clock size={14}/> Chờ điểm danh</span>;
        }
    };

    if (!isClient) {
        return (
            <Section title="Chấm công Giáo viên & Trợ giảng" icon={ClipboardCheck}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        )
    }

    return (
        <Section title="Chấm công Giáo viên & Trợ giảng" icon={ClipboardCheck}>
             <div className="flex items-center gap-4 mb-4">
                 <label htmlFor="attendance-date" className="font-semibold text-gray-700">Chọn ngày:</label>
                 <input
                     type="date"
                     id="attendance-date"
                     value={selectedDate}
                     onChange={(e) => setSelectedDate(e.target.value)}
                     className="border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                 />
             </div>

             <div className="overflow-x-auto">
                 {sessionsForSelectedDate.length > 0 ? (
                     <table className="w-full text-sm text-left text-gray-600">
                         <thead className="bg-gray-50 text-gray-700 uppercase text-xs">
                             <tr>
                                 <th scope="col" className="px-6 py-3">Lớp học</th>
                                 <th scope="col" className="px-6 py-3">Thời gian</th>
                                 <th scope="col" className="px-6 py-3">Nhân sự</th>
                                 <th scope="col" className="px-6 py-3">Vai trò</th>
                                 <th scope="col" className="px-6 py-3">Trạng thái</th>
                                 <th scope="col" className="px-6 py-3 text-center">Hành động</th>
                             </tr>
                         </thead>
                         <tbody>
                             {sessionsForSelectedDate.map(session => (
                                 <tr key={session.sessionId} className="bg-white border-b hover:bg-gray-50">
                                     <td className="px-6 py-4">
                                         <div className="font-semibold text-gray-800">{session.courseName}</div>
                                         <div className="text-xs font-mono text-gray-500">{session.classCode}</div>
                                     </td>
                                     <td className="px-6 py-4 font-mono">{session.sessionTime}</td>
                                     <td className="px-6 py-4 font-medium">{session.personName}</td>
                                     <td className="px-6 py-4">{session.role}</td>
                                     <td className="px-6 py-4">{getStatusBadge(session.status)}</td>
                                     <td className="px-6 py-4">
                                         <div className="flex items-center justify-center gap-2">
                                             <button 
                                                 onClick={() => onUpdateAttendance(session.sessionId, 'PRESENT')}
                                                 disabled={session.status === 'PRESENT'}
                                                 className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                 title="Đánh dấu 'Đã dạy'"
                                             >
                                                 <Check size={16} />
                                             </button>
                                             <button 
                                                 onClick={() => onUpdateAttendance(session.sessionId, 'ABSENT')}
                                                 disabled={session.status === 'ABSENT'}
                                                 className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                 title="Đánh dấu 'Vắng'"
                                             >
                                                 <X size={16} />
                                             </button>
                                         </div>
                                     </td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 ) : (
                     <div className="text-center py-12 text-gray-500">
                         <p className="font-semibold text-lg">Không có ca dạy nào diễn ra trong ngày đã chọn.</p>
                     </div>
                 )}
             </div>
        </Section>
    );
};
