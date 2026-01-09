
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Wallet, Loader2, LineChart as LineChartIcon, PieChart as PieChartIcon } from 'lucide-react';
import { Section } from './ui-elements';
import { Invoice, HourlyPayslip, PermanentPayslip, ClassInfo, KpiTargets } from '@/lib/types';
import { Progress } from "@/components/ui/progress";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { subMonths, format } from 'date-fns';

const StatCard = ({ title, value, icon: Icon, color, target, formatTargetAsCurrency = false }: { title: string, value: string | number, icon: any, color: string, target?: number, formatTargetAsCurrency?: boolean }) => {
    const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.-]+/g, '')) : value;
    const progress = target && typeof numericValue === 'number' ? (numericValue / target) * 100 : undefined;

    return (
        <div className="bg-white p-5 rounded-xl border border-gray-200">
            <div className="flex items-start justify-between">
                <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="text-white" size={20} />
                </div>
                 {target !== undefined && <span className="text-xs font-semibold text-gray-500">Mục tiêu: {formatTargetAsCurrency ? new Intl.NumberFormat('vi-VN').format(target) : target}{formatTargetAsCurrency ? 'tr' : '%'}</span>}
            </div>
            <div className="mt-2">
                <p className="text-sm text-gray-500 font-medium">{title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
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


export const FinancialOverviewPage = ({ invoices, hourlyPayslips, permanentPayslips, classes, kpiTargets }: { invoices: Invoice[], hourlyPayslips: HourlyPayslip[], permanentPayslips: PermanentPayslip[], classes: ClassInfo[], kpiTargets: KpiTargets }) => {
    const [isClient, setIsClient] = useState(false);
    useEffect(() => setIsClient(true), []);
    const formatCurrency = (val: number) => new Intl.NumberFormat('vi-VN').format(val);

    const monthlyData = useMemo(() => {
        if (!isClient) return { monthlyChartData: [], currentMonthStats: null, courseRevenueData: [] };
        
        const now = new Date();
        const data: { [key: string]: { revenue: number, payroll: number } } = {};
        
        for (let i = 5; i >= 0; i--) {
            const d = subMonths(now, i);
            const key = format(d, 'yyyy-MM');
            data[key] = { revenue: 0, payroll: 0 };
        }

        invoices.forEach(inv => {
            if (inv.status === 'Đã thanh toán') {
                const key = format(new Date(inv.issueDate), 'yyyy-MM');
                if(data[key]) data[key].revenue += inv.amount;
            }
        });

        [...hourlyPayslips, ...permanentPayslips].forEach(p => {
             const key = `${p.year}-${p.month.toString().padStart(2, '0')}`;
             if(data[key]) data[key].payroll += ('totalPay' in p ? p.totalPay : p.finalSalary);
        });

        const monthlyChartData = Object.entries(data).map(([key, { revenue, payroll }]) => ({
            month: format(new Date(key), 'MMM yy'),
            "Doanh thu": revenue / 1000000, // in millions
            "Chi phí lương": payroll / 1000000,
        }));

        const currentMonthKey = format(now, 'yyyy-MM');
        const currentMonthRevenue = data[currentMonthKey]?.revenue || 0;
        const currentMonthPayroll = data[currentMonthKey]?.payroll || 0;
        const profit = currentMonthRevenue - currentMonthPayroll;
        const profitMargin = currentMonthRevenue > 0 ? (profit / currentMonthRevenue) * 100 : 0;
        
        const totalPaidInvoices = invoices.filter(i => i.status === 'Đã thanh toán').length;
        const paymentRate = invoices.length > 0 ? (totalPaidInvoices / invoices.length) * 100 : 0;

        const currentMonthStats = {
            revenue: currentMonthRevenue,
            payroll: currentMonthPayroll,
            profit: profit,
            profitMargin: profitMargin,
            paymentRate,
        };

        const courseRevenue = invoices.filter(i => i.status === 'Đã thanh toán').reduce((acc, inv) => {
            acc[inv.courseName] = (acc[inv.courseName] || 0) + inv.amount;
            return acc;
        }, {} as Record<string, number>);

        const courseRevenueData = Object.entries(courseRevenue).map(([name, value]) => ({ name, value }));

        return { monthlyChartData, currentMonthStats, courseRevenueData };

    }, [isClient, invoices, hourlyPayslips, permanentPayslips]);
    
    const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

    if (!isClient || !monthlyData.currentMonthStats) {
        return (
            <Section title="Tổng quan tài chính" icon={DollarSign}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        );
    }
    
    return (
        <Section title="Tổng quan tài chính" icon={DollarSign}>
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    <StatCard title="Tổng doanh thu (tháng)" value={`${formatCurrency(monthlyData.currentMonthStats.revenue / 1000000)}tr`} icon={TrendingUp} color="bg-green-500" target={kpiTargets.finance.revenueTarget / 1000000} formatTargetAsCurrency />
                    <StatCard title="Chi phí lương (tháng)" value={`${formatCurrency(monthlyData.currentMonthStats.payroll / 1000000)}tr`} icon={TrendingDown} color="bg-red-500" />
                    <StatCard title="Lợi nhuận dự kiến" value={`${formatCurrency(monthlyData.currentMonthStats.profit / 1000000)}tr`} icon={Wallet} color="bg-blue-500" />
                    <StatCard title="Tỷ suất lợi nhuận" value={`${monthlyData.currentMonthStats.profitMargin.toFixed(1)}%`} icon={PieChartIcon} color="bg-yellow-500" target={kpiTargets.finance.profitMarginTarget} />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Doanh thu vs Chi phí lương (6 tháng)</h3>
                         <ResponsiveContainer width="100%" height={300}>
                            <ComposedChart data={monthlyData.monthlyChartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" fontSize={12} />
                                <YAxis unit="tr" fontSize={12}/>
                                <Tooltip formatter={(value: number, name: string) => [`${value.toFixed(2)} tr`, name]} />
                                <Legend />
                                <Bar dataKey="Doanh thu" fill="#82ca9d" barSize={20} />
                                <Line type="monotone" dataKey="Chi phí lương" stroke="#ff7300" />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Cơ cấu doanh thu theo khóa học</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={monthlyData.courseRevenueData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                                    {monthlyData.courseRevenueData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value: number) => [formatCurrency(value) + 'đ', 'Doanh thu']}/>
                                <Legend/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>
        </Section>
    );
};
