
"use client";

import React, { useMemo, useState, useEffect } from 'react';
import { Sparkles, Megaphone, Ticket, TrendingUp, BarChart3, Loader2 } from 'lucide-react';
import { Section } from './ui-elements';
import { Lead, Voucher, KpiTargets } from '@/lib/types';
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
    const progress = target !== undefined && typeof value === 'number' ? (value / target) * 100 : undefined;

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

export const MarketingOverviewPage = ({ leads, vouchers, kpiTargets }: { leads: Lead[], vouchers: Voucher[], kpiTargets: KpiTargets }) => {
    const [isClient, setIsClient] = useState(false);
    useEffect(() => {
        setIsClient(true);
    }, []);

    const overviewData = useMemo(() => {
        if (!isClient) return null;

        const currentMonth = new Date().getMonth();
        const leadsThisMonth = leads.filter(l => new Date(l.lastContacted).getMonth() === currentMonth);
        const newLeadsCount = leadsThisMonth.length;
        
        const totalVoucherUsage = vouchers.reduce((sum, v) => sum + v.usageCount, 0);

        const leadsBySource = leads.reduce((acc, lead) => {
            acc[lead.source] = (acc[lead.source] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const leadsSourceChartData = Object.entries(leadsBySource).map(([name, value]) => ({ name, value }));

        const voucherUsageChartData = vouchers
            .filter(v => v.status === 'ACTIVE' || v.status === 'UNAVAILABLE')
            .map(v => ({ name: v.code, 'Lượt sử dụng': v.usageCount }))
            .sort((a, b) => b['Lượt sử dụng'] - a['Lượt sử dụng']);
            
        const convertedLeads = leads.filter(l => l.status === 'Đã chốt').length;
        const conversionRate = leads.length > 0 ? (convertedLeads / leads.length) * 100 : 0;

        return {
            newLeadsThisMonth: newLeadsCount,
            totalVoucherUsage,
            conversionRate: parseFloat(conversionRate.toFixed(1)),
            leadsSourceChartData,
            voucherUsageChartData
        };

    }, [isClient, leads, vouchers]);
    
    const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'];

    if (!isClient || !overviewData) {
         return (
            <Section title="Tổng quan Marketing" icon={Sparkles}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        );
    }
    
    return (
        <Section title="Tổng quan Marketing" icon={Sparkles}>
            <div className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <StatCard title="Leads mới (tháng)" value={overviewData.newLeadsThisMonth} icon={Megaphone} color="bg-blue-500" target={kpiTargets.marketing.newLeadsTarget} />
                    <StatCard title="Tổng lượt dùng Voucher" value={overviewData.totalVoucherUsage} icon={Ticket} color="bg-green-500" target={kpiTargets.marketing.voucherUsageTarget} />
                    <StatCard title="Tỷ lệ chuyển đổi chung" value={`${overviewData.conversionRate}%`} icon={TrendingUp} color="bg-yellow-500" target={kpiTargets.admissions.conversionRateTarget} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Phân bổ Leads theo nguồn</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={overviewData.leadsSourceChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                     {overviewData.leadsSourceChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                 <Tooltip formatter={(value: number) => [`${value} leads`]}/>
                                 <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="lg:col-span-3 bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Hiệu quả sử dụng Voucher</h3>
                         <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={overviewData.voucherUsageChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="Lượt sử dụng" fill="#82ca9d" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </Section>
    );
};
