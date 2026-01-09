

"use client";

import React, { useMemo, useState } from 'react';
import { Award, BarChart3, TrendingUp, DollarSign, Users, Info, ChevronDown, UserCheck, Ticket } from 'lucide-react';
import { Section } from './ui-elements';
import { KpiTargets, Invoice, Lead, ClassInfo, Student, User, Voucher } from '@/lib/types';
import { Progress } from "@/components/ui/progress";
import { useRouter } from 'next/navigation';

type Department = 'FINANCE' | 'ADMISSIONS' | 'ACADEMIC' | 'HR' | 'MARKETING';

const KpiItem = ({ label, actual, target, formatFn }: { label: string, actual: number, target: number, formatFn: (val: number) => string | number }) => {
    const progress = target > 0 ? (actual / target) * 100 : 0;
    const isOverTarget = actual >= target;

    return (
        <div>
            <div className="flex justify-between items-baseline mb-1">
                <span className="text-sm font-medium text-gray-600">{label}</span>
                <span className={`text-sm font-semibold ${isOverTarget ? 'text-green-600' : 'text-orange-600'}`}>
                    {formatFn(actual)} / {formatFn(target)}
                </span>
            </div>
            <Progress value={progress} className="h-3" />
            <p className="text-xs text-right text-gray-500 mt-1">{progress.toFixed(0)}% Hoàn thành</p>
        </div>
    );
};

const DepartmentReport = ({ title, icon: Icon, kpis, onNavigate }: { title: string, icon: any, kpis: React.ReactNode, onNavigate: () => void }) => (
    <div className="bg-white p-6 rounded-xl border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
            <Icon className="text-green-700" size={24} />
            <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
        </div>
        <div className="space-y-5">{kpis}</div>
        <div className="mt-6 border-t pt-4">
            <h4 className="text-md font-semibold text-gray-700 mb-2">Đánh giá & Chấm điểm</h4>
            <p className="text-xs text-gray-500 mb-3">Xem lại mục tiêu và chấm điểm cho từng nhân viên trong phòng ban.</p>
            <button
                onClick={onNavigate}
                className="mt-2 w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 font-semibold rounded-lg hover:bg-blue-700"
            >
                <UserCheck size={16} />
                Chấm điểm cho nhân viên
            </button>
        </div>
    </div>
);


export const KpiEvaluationPage = ({ kpiTargets, invoices, leads, classes, students, staff, vouchers, onNavigate }: {
    kpiTargets: KpiTargets,
    invoices: Invoice[],
    leads: Lead[],
    classes: ClassInfo[],
    students: Student[],
    staff: User[],
    vouchers: Voucher[],
    onNavigate: (href: string) => void;
}) => {
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
    const [selectedDepartment, setSelectedDepartment] = useState<Department | 'ALL'>('ALL');


    const formatCurrency = (val: number) => `${(val / 1000000).toFixed(1)}tr`;
    const formatPercentage = (val: number) => `${val.toFixed(1)}%`;
    const formatNumber = (val: number) => val;

    const actualData = useMemo(() => {
        const [year, month] = selectedMonth.split('-').map(Number);

        const monthlyInvoices = invoices.filter(i => i.status === 'Đã thanh toán' && new Date(i.issueDate).getFullYear() === year && new Date(i.issueDate).getMonth() === month - 1);
        const monthlyLeads = leads.filter(l => new Date(l.lastContacted).getFullYear() === year && new Date(l.lastContacted).getMonth() === month - 1);
        const convertedLeads = monthlyLeads.filter(l => l.status === 'Đã chốt').length;

        const newHires = staff.filter(s => new Date(s.startDate).getFullYear() === year && new Date(s.startDate).getMonth() === month - 1).length;
        const leavers = staff.filter(s => s.status === 'INACTIVE').length; // This is a simplification
        const turnoverRate = staff.length > 0 ? (leavers / staff.length) * 100 : 0;

        const usedVouchers = vouchers.reduce((sum, v) => sum + v.usageCount, 0); // Simplified total usage

        return {
            finance: {
                revenue: monthlyInvoices.reduce((sum, i) => sum + i.amount, 0),
                profitMargin: 25, // Dummy value
            },
            admissions: {
                conversionRate: monthlyLeads.length > 0 ? (convertedLeads / monthlyLeads.length) * 100 : 0,
            },
            academic: {
                attendanceRate: 96.5, // Dummy value
                avgClassSize: classes.length > 0 && students.length > 0 ? students.length / classes.length : 0,
            },
            hr: {
                newHires: newHires,
                turnoverRate: turnoverRate,
            },
            marketing: {
                newLeads: monthlyLeads.length,
                voucherUsage: usedVouchers,
            }
        };
    }, [selectedMonth, invoices, leads, classes, students, staff, vouchers]);

    const departments: { id: Department, name: string, icon: any }[] = [
        { id: 'FINANCE', name: 'Tài chính', icon: DollarSign },
        { id: 'MARKETING', name: 'Marketing', icon: Ticket },
        { id: 'ADMISSIONS', name: 'Tuyển sinh', icon: TrendingUp },
        { id: 'ACADEMIC', name: 'Học vụ', icon: BarChart3 },
        { id: 'HR', name: 'Nhân sự', icon: Users },
    ];

    const visibleDepartments = departments.filter(d => selectedDepartment === 'ALL' || selectedDepartment === d.id);

    const handleNavigateToStaff = (department: Department) => {
        onNavigate('/hr/employees');
    };


    return (
        <Section
            title="Báo cáo & Đánh giá KPIs"
            icon={Award}
            actions={
                <div className="flex items-center gap-4">
                    <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="p-2 border border-gray-300 rounded-md text-sm" />
                    <select value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value as any)} className="p-2 border border-gray-300 rounded-md text-sm bg-white">
                        <option value="ALL">Tất cả phòng ban</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                </div>
            }
        >
            <p className="text-sm text-gray-600 mb-6 flex items-center gap-2">
                <Info size={16} />
                Đây là trang tổng hợp hiệu suất của các phòng ban so với mục tiêu đã được thiết lập.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {visibleDepartments.map(dept => (
                    <DepartmentReport
                        key={dept.id}
                        title={dept.name}
                        icon={dept.icon}
                        onNavigate={() => handleNavigateToStaff(dept.id)}
                        kpis={
                            <>
                                {dept.id === 'FINANCE' && <>
                                    <KpiItem label="Doanh thu" actual={actualData.finance.revenue} target={kpiTargets.finance.revenueTarget} formatFn={formatCurrency} />
                                    <KpiItem label="Tỷ suất lợi nhuận" actual={actualData.finance.profitMargin} target={kpiTargets.finance.profitMarginTarget} formatFn={formatPercentage} />
                                </>}
                                {dept.id === 'MARKETING' && <>
                                    <KpiItem label="Leads mới" actual={actualData.marketing.newLeads} target={kpiTargets.marketing.newLeadsTarget} formatFn={formatNumber} />
                                    <KpiItem label="Lượt dùng Voucher" actual={actualData.marketing.voucherUsage} target={kpiTargets.marketing.voucherUsageTarget} formatFn={formatNumber} />
                                </>}
                                {dept.id === 'ADMISSIONS' && <>
                                    <KpiItem label="Tỷ lệ chuyển đổi" actual={actualData.admissions.conversionRate} target={kpiTargets.admissions.conversionRateTarget} formatFn={formatPercentage} />
                                </>}
                                {dept.id === 'ACADEMIC' && <>
                                    <KpiItem label="Tỷ lệ chuyên cần" actual={actualData.academic.attendanceRate} target={kpiTargets.academic.attendanceRateTarget} formatFn={formatPercentage} />
                                    <KpiItem label="Sĩ số trung bình" actual={actualData.academic.avgClassSize} target={kpiTargets.academic.avgClassSizeTarget} formatFn={formatNumber} />
                                </>}
                                {dept.id === 'HR' && <>
                                    <KpiItem label="Tuyển mới" actual={actualData.hr.newHires} target={kpiTargets.hr.newHiresTarget} formatFn={formatNumber} />
                                    <KpiItem label="Tỷ lệ nghỉ việc" actual={actualData.hr.turnoverRate} target={kpiTargets.hr.turnoverRateTarget} formatFn={formatPercentage} />
                                </>}
                            </>
                        }
                    />
                ))}
            </div>
        </Section>
    );
};
