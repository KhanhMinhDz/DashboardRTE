
"use client";
import { User } from '@/lib/types';
import React, { useMemo, useState, useEffect } from 'react';
import { ClipboardList, Loader2 } from 'lucide-react';
import { Section } from './ui-elements';

export const TeachingLogsPage = ({ logs, staffList, currentUser }: { logs: any[], staffList: User[], currentUser: User | null }) => {
    const [isClient, setIsClient] = useState(false);
    
    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!currentUser) {
        return (
            <Section title="Nhật ký giảng dạy & Tổng hợp giờ dạy" icon={ClipboardList}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                    <p className="ml-4 text-gray-600">Đang tải dữ liệu...</p>
                </div>
            </Section>
        );
    }
    const isManager = currentUser && (Array.isArray(currentUser.role) && (currentUser.role.includes('CEO') || currentUser.role.includes('ACADEMIC') || currentUser.role.includes('HR')));

    const [selectedStaffId, setSelectedStaffId] = useState(isManager ? 'all' : currentUser.id);
    const [selectedRole, setSelectedRole] = useState('all');
    const [selectedMonth, setSelectedMonth] = useState('');
    
    useEffect(() => {
        setSelectedMonth(new Date().toISOString().slice(0, 7));
    }, [])

    const teachingStaff = useMemo(() => {
        return staffList.filter((s: User) => Array.isArray(s.role) && (s.role.includes('TEACHER') || s.role.includes('TA')));
    }, [staffList]);

    const filteredLogs = useMemo(() => {
        if (!isClient) return [];
        return logs.filter((log: any) => {
            const staffMatch = selectedStaffId === 'all' || log.employeeId === selectedStaffId;
            const logRoles = Array.isArray(log.employeeRole) ? log.employeeRole : [log.employeeRole];
            const roleMatch = !isManager || selectedRole === 'all' || logRoles.includes(selectedRole);
            const monthMatch = log.date.startsWith(selectedMonth);
            return staffMatch && roleMatch && monthMatch;
        });
    }, [logs, selectedStaffId, selectedRole, selectedMonth, isManager, isClient]);

    const totalHours = useMemo(() => {
        return filteredLogs.reduce((sum: number, log: any) => sum + log.sessionDuration, 0);
    }, [filteredLogs]);

    if (!isClient) {
        return (
            <Section title="Nhật ký giảng dạy & Tổng hợp giờ dạy" icon={ClipboardList}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        );
    }

    return (
        <Section title="Nhật ký giảng dạy & Tổng hợp giờ dạy" icon={ClipboardList}>
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-6 p-4 bg-white rounded-xl border border-gray-200">
                <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Chọn tháng</label>
                        <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="w-full md:w-auto p-2 border border-gray-300 rounded-md"/>
                    </div>
                    {isManager && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo nhân sự</label>
                                <select value={selectedStaffId} onChange={e => setSelectedStaffId(e.target.value)} className="w-full md:w-auto p-2 border border-gray-300 rounded-md">
                                    <option value="all">Tất cả nhân sự</option>
                                    {teachingStaff.map((s: User) => <option key={s.id} value={s.id}>{s.name} - {Array.isArray(s.role) ? s.role.join(', ') : s.role}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo vai trò</label>
                                <select value={selectedRole} onChange={e => setSelectedRole(e.target.value)} className="w-full md:w-auto p-2 border border-gray-300 rounded-md">
                                    <option value="all">Tất cả vai trò</option>
                                    <option value="TEACHER">Giáo viên</option>
                                    <option value="TA">Trợ giảng</option>
                                </select>
                            </div>
                        </>
                    )}
                </div>
                <div className="bg-green-50 p-3 rounded-lg flex flex-col justify-center items-center w-full md:w-48 mt-4 md:mt-0">
                    <p className="text-sm font-medium text-green-800">Tổng giờ dạy</p>
                    <p className="text-3xl font-bold text-green-700 mt-1">{totalHours.toFixed(1)} giờ</p>
                </div>
            </div>

             <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Ngày</th>
                            <th scope="col" className="px-6 py-3">Nhân sự</th>
                            <th scope="col" className="px-6 py-3">Lớp học</th>
                            <th scope="col" className="px-6 py-3 text-center">Thời lượng</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.length > 0 ? filteredLogs.map((log: any) => (
                            <tr key={log.logId} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4">{new Date(log.date).toLocaleDateString('vi-VN')}</td>
                                <td className="px-6 py-4">
                                     <div className="font-medium text-gray-900">{log.employeeName}</div>
                                     <div className="text-xs text-gray-500">{Array.isArray(log.employeeRole) ? log.employeeRole.join(', ') : log.employeeRole}</div>
                                </td>
                                 <td className="px-6 py-4">
                                     <div className="font-medium text-gray-900">{log.courseName}</div>
                                     <div className="text-xs text-gray-500 font-mono">{log.classCode}</div>
                                </td>
                                <td className="px-6 py-4 text-center font-semibold">{log.sessionDuration.toFixed(1)} giờ</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={4} className="text-center py-12 text-gray-500">
                                    Không có nhật ký giảng dạy nào cho lựa chọn này.
                                </td>
                            </tr>
                        )}
                    </tbody>
                 </table>
             </div>
        </Section>
    );
};
