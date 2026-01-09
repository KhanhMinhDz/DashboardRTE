
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { GraduationCap, Users, BarChart3, Clock, Loader2 } from 'lucide-react';
import { Section } from './ui-elements';
import { ClassInfo, AttendanceRecord, Student, KpiTargets, User } from '@/lib/types';
import { Progress } from "@/components/ui/progress";
import {
    ResponsiveContainer,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    Bar,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

const StatCard = ({ title, value, icon: Icon, color, target }: { title: string, value: string | number, icon: any, color: string, target?: number }) => {
    const progress = target && typeof value === 'number' ? (value / target) * 100 : undefined;

    return (
        <div className="bg-white p-5 rounded-xl border border-gray-200">
            <div className="flex items-start justify-between">
                <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="text-white" size={24} />
                </div>
                {target !== undefined && <span className="text-xs font-semibold text-gray-500">Mục tiêu: {target}</span>}
            </div>
            <div className="mt-2">
                <p className="text-sm text-gray-500 font-medium">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
                {progress !== undefined && (
                    <div className="mt-2">
                        <Progress value={progress} className="h-2" />
                        <p className="text-xs text-right text-gray-500 mt-1">{progress.toFixed(0)}%</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export const AcademicOverviewPage = ({ classes, attendanceHistory, students, kpiTargets, currentUser }: { classes: ClassInfo[], attendanceHistory: AttendanceRecord[], students: Student[] | null, kpiTargets: KpiTargets, currentUser: User | null }) => {
    const [isClient, setIsClient] = useState(false);
    useEffect(() => {
        setIsClient(true);
    }, []);

    const overviewData = useMemo(() => {
        if (!isClient || !students) return null;

        const visibleClasses = (currentUser && (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA')))
            ? classes.filter(c => c.teacher === currentUser.name || c.ta === currentUser.name)
            : classes;

        // Consider any class not ended as "active" for overview.
        const activeClasses = visibleClasses.filter(c => c.status !== 'Đã kết thúc');
        const totalStudentsInActiveClasses = activeClasses.reduce((sum, c) => sum + c.students.length, 0);
        const averageClassSize = activeClasses.length > 0 ? parseFloat((totalStudentsInActiveClasses / activeClasses.length).toFixed(1)) : 0;

        const currentMonthStr = new Date().toISOString().slice(0, 7);
        const activeClassCodes = new Set(activeClasses.map(c => c.classCode));
        const relevantHistory = attendanceHistory
            .filter(rec => rec.date.startsWith(currentMonthStr))
            .filter(rec => activeClassCodes.has(rec.classCode));

        const isAttended = (status: AttendanceRecord['status']) => status === 'Present' || status === 'Late' || status === 'Excused';
        const totalMarked = relevantHistory.filter(r => r.status !== 'Not Set').length;
        const totalAttended = relevantHistory.filter(r => isAttended(r.status)).length;
        const avgAttendanceRate = totalMarked > 0 ? parseFloat(((totalAttended / totalMarked) * 100).toFixed(0)) : 0;

        // Weekly attendance (Tuần 1-4) within the current month.
        const weeklyBuckets = [
            { name: 'Tuần 1', startDay: 1, endDay: 7 },
            { name: 'Tuần 2', startDay: 8, endDay: 14 },
            { name: 'Tuần 3', startDay: 15, endDay: 21 },
            { name: 'Tuần 4', startDay: 22, endDay: 31 },
        ];
        const attendanceTrendData = weeklyBuckets.map(bucket => {
            const bucketRecords = relevantHistory.filter(r => {
                const day = Number(r.date.slice(8, 10));
                return day >= bucket.startDay && day <= bucket.endDay;
            });
            const marked = bucketRecords.filter(r => r.status !== 'Not Set').length;
            const attended = bucketRecords.filter(r => isAttended(r.status)).length;
            const rate = marked > 0 ? Math.round((attended / marked) * 100) : 0;
            return { name: bucket.name, rate };
        });

        const courseDistribution = activeClasses.reduce((acc, cls) => {
            acc[cls.courseName] = (acc[cls.courseName] || 0) + cls.students.length;
            return acc;
        }, {} as Record<string, number>);

        const courseChartData = Object.entries(courseDistribution).map(([name, value]) => ({ name, value }));

        return {
            totalActiveClasses: activeClasses.length,
            totalStudents: students.length || 0,
            averageClassSize,
            avgAttendanceRate,
            courseChartData,
            attendanceTrendData,
        };

    }, [isClient, classes, attendanceHistory, students, currentUser]);

    const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

    if (!isClient || !overviewData) {
        return (
            <Section title="Tổng quan học vụ" icon={GraduationCap}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        );
    }

    return (
        <Section title="Tổng quan học vụ" icon={GraduationCap}>
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    <StatCard title="Lớp đang hoạt động" value={overviewData.totalActiveClasses} icon={GraduationCap} color="bg-blue-500" />
                    <StatCard title="Tổng số học viên" value={overviewData.totalStudents} icon={Users} color="bg-green-500" />
                    <StatCard title="Sĩ số trung bình" value={overviewData.averageClassSize} icon={Users} color="bg-purple-500" target={kpiTargets.academic.avgClassSizeTarget} />
                    <StatCard title="Chuyên cần tháng này" value={`${overviewData.avgAttendanceRate}%`} icon={BarChart3} color="bg-yellow-500" target={kpiTargets.academic.attendanceRateTarget} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Phân bổ học viên theo khóa học</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={overviewData.courseChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                    {overviewData.courseChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => [`${value} học viên`]} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Tình hình chuyên cần</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={overviewData.attendanceTrendData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} />
                                <YAxis domain={[80, 100]} unit="%" fontSize={12} />
                                <Tooltip formatter={(value) => [`${value}%`]} />
                                <Bar dataKey="rate" name="Tỷ lệ chuyên cần" fill="#82ca9d" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </Section>
    );
};
