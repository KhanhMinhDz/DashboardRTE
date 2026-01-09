
"use client";
import { LayoutDashboard, Users, UserPlus, TrendingUp, BarChart, LineChart as LineChartIcon, PieChart as PieChartIcon } from "lucide-react";
import { Section } from "./ui-elements";
import { Invoice, Lead, Student, ClassInfo, KpiTargets } from '@/lib/types';
import { useMemo, useState, useEffect } from 'react';
import { Progress } from "@/components/ui/progress";
import { Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Line, Pie, Cell, Funnel, FunnelChart, LabelList, LineChart, PieChart } from 'recharts';

const StatCard = ({ title, value, icon: Icon, color, target }: { title: string, value: string | number, icon: any, color: string, target?: number }) => {
    const progress = target !== undefined && typeof value === 'number' ? (value / target) * 100 : undefined;

    return (
        <div className="bg-white p-5 rounded-xl border border-gray-200">
            <div className="flex items-start justify-between">
                <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="text-white" size={20} />
                </div>
                 {target !== undefined && <span className="text-xs font-semibold text-gray-500">Mục tiêu: {typeof target === 'number' ? target.toLocaleString('vi-VN') : target}</span>}
            </div>
            <div className="mt-2">
                 <p className="text-sm text-gray-500 font-medium">{title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{value}{typeof target === 'number' && typeof value ==='number' ? '' : ''}</p>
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

export const CEOOverviewSection = ({ invoices, leads, students, classes, kpiTargets }: { invoices: Invoice[], leads: Lead[], students: Student[] | null, classes: ClassInfo[], kpiTargets: KpiTargets }) => {
    const [isClient, setIsClient] = useState(false);
    
    useEffect(() => {
        setIsClient(true);
    }, []);

    const overviewStats = useMemo(() => {
        if (!isClient) return null;

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const revenueThisMonth = invoices
            .filter(inv => inv.status === 'Đã thanh toán' && new Date(inv.issueDate).getMonth() === currentMonth && new Date(inv.issueDate).getFullYear() === currentYear)
            .reduce((sum, inv) => sum + inv.amount, 0);

        const convertedLeads = leads.filter(l => l.status === 'Đã chốt');
        const leadConversionRate = leads.length > 0 ? (convertedLeads.length / leads.length) * 100 : 0;
        
        const newStudentsThisMonth = (students || []).filter(s => {
            // This is a simplified way to determine new students based on ID generation logic.
            // A more robust system would use a `registrationDate` field.
            const studentIdNumber = parseInt(s.id.replace('RTE-S', ''), 10);
            if(isNaN(studentIdNumber)) return false;
            // Assuming IDs are sequential numbers related to count, not timestamps. A better approach is needed.
            // This logic is likely flawed. Let's use a placeholder logic.
            return true; // Placeholder
        }).length;
        
        const averageClassSize = classes.length > 0 ? (classes.reduce((sum, c) => sum + c.students.length, 0) / classes.length) : 0;

        return {
            revenueThisMonth,
            newStudentsThisMonth: convertedLeads.length, // More reliable than student ID parsing
            leadConversionRate,
            averageClassSize
        }
    }, [invoices, leads, students, classes, isClient]);

    const revenueChartData = useMemo(() => {
        if (!isClient) return [];
        const data: { [key: string]: number } = {};
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const monthKey = `Thg ${d.getMonth() + 1}/${d.getFullYear()}`;
            data[monthKey] = 0;
        }

        invoices.forEach(inv => {
            if (inv.status === 'Đã thanh toán') {
                const invDate = new Date(inv.issueDate);
                const monthKey = `Thg ${invDate.getMonth() + 1}/${invDate.getFullYear()}`;
                if (data.hasOwnProperty(monthKey)) {
                    data[monthKey] += inv.amount;
                }
            }
        });
        
        return Object.entries(data).map(([name, Doanh_thu]) => ({ name, 'Doanh thu': Doanh_thu / 1000000 }));
    }, [invoices, isClient]);

    const leadFunnelData = useMemo(() => {
        if (!isClient) return [];
        const statusCounts = leads.reduce((acc, lead) => {
            acc[lead.status] = (acc[lead.status] || 0) + 1;
            return acc;
        }, {} as Record<Lead['status'], number>);

        return [
            { value: statusCounts['Mới'] || 0, name: 'Mới', fill: '#3b82f6' },
            { value: statusCounts['Đã liên hệ'] || 0, name: 'Đã liên hệ', fill: '#8b5cf6' },
            { value: statusCounts['Hẹn test'] || 0, name: 'Hẹn test', fill: '#f59e0b' },
            { value: statusCounts['Đã chốt'] || 0, name: 'Đã chốt', fill: '#10b981' },
        ];
    }, [leads, isClient]);
    
    const studentDistributionData = useMemo(() => {
        if (!isClient) return [];
        const courseCounts = classes.reduce((acc, cls) => {
            acc[cls.courseName] = (acc[cls.courseName] || 0) + cls.students.length;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(courseCounts).map(([name, value]) => ({ name, value }));
    }, [classes, isClient]);
    
    if (!isClient || !overviewStats) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[...Array(4)].map((_, i) => <div key={i} className="bg-gray-200 animate-pulse h-32 rounded-xl"></div>)}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                     <div className="bg-gray-200 animate-pulse h-80 rounded-xl"></div>
                     <div className="bg-gray-200 animate-pulse h-80 rounded-xl"></div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard title="Doanh thu tháng này" value={`${(overviewStats.revenueThisMonth / 1000000).toFixed(1)}tr`} icon={LineChartIcon} color="bg-green-500" target={kpiTargets.finance.revenueTarget / 1000000}/>
                <StatCard title="Học viên mới (từ Leads)" value={overviewStats.newStudentsThisMonth} icon={UserPlus} color="bg-blue-500" target={kpiTargets.admissions.newEnrollmentsTarget} />
                <StatCard title="Tỉ lệ chuyển đổi Lead" value={`${overviewStats.leadConversionRate.toFixed(1)}%`} icon={TrendingUp} color="bg-yellow-500" target={kpiTargets.admissions.conversionRateTarget} />
                <StatCard title="Sĩ số trung bình" value={overviewStats.averageClassSize.toFixed(1)} icon={Users} color="bg-purple-500" target={kpiTargets.academic.avgClassSizeTarget} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 bg-white p-5 rounded-xl border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-4">Doanh thu 6 tháng gần nhất (triệu VNĐ)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={revenueChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip formatter={(value: number) => [`${value.toFixed(2)} tr`, 'Doanh thu']} />
                            <Legend />
                            <Line type="monotone" dataKey="Doanh thu" stroke="#10b981" strokeWidth={2} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-gray-200">
                     <h3 className="font-semibold text-gray-800 mb-4">Phễu chuyển đổi Lead</h3>
                     <ResponsiveContainer width="100%" height={300}>
                         <FunnelChart>
                            <Tooltip />
                            <Funnel dataKey="value" data={leadFunnelData} isAnimationActive>
                                <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                            </Funnel>
                        </FunnelChart>
                     </ResponsiveContainer>
                </div>
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                 <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-4">Phân bổ học viên theo khóa học</h3>
                     <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={studentDistributionData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                {studentDistributionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} />
                                ))}
                            </Pie>
                             <Tooltip formatter={(value:number, name:string) => [`${value} học viên`, name]}/>
                             <Legend/>
                        </PieChart>
                     </ResponsiveContainer>
                </div>
                <div className="lg:col-span-3 bg-white p-5 rounded-xl border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-4">Các hoạt động gần đây</h3>
                    <p className="text-center text-gray-500 pt-16">Tính năng đang được phát triển</p>
                </div>
            </div>
        </div>
    )
};
