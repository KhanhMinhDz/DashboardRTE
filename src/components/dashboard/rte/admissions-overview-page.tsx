
"use client";

import React, { useMemo, useState, useEffect } from 'react';
import { Megaphone, Users, TrendingUp, BarChart3, Loader2 } from 'lucide-react';
import { Section } from './ui-elements';
import { Lead, User, KpiTargets } from '@/lib/types';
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
  FunnelChart,
  Funnel,
  LabelList,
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
                <p className="text-2xl font-bold text-gray-800">{value}{target !== undefined && typeof value === 'number' ? '' : ''}</p>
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

export const AdmissionsOverviewPage = ({ leads, staff, kpiTargets }: { leads: Lead[], staff: User[], kpiTargets: KpiTargets }) => {
    const [isClient, setIsClient] = useState(false);
    useEffect(() => {
        setIsClient(true);
    }, []);

    const overviewData = useMemo(() => {
        if (!isClient) return null;

        const currentMonth = new Date().getMonth();
        const leadsThisMonth = leads.filter(l => new Date(l.lastContacted).getMonth() === currentMonth);
        const newLeadsCount = leads.filter(l => l.status === 'Mới' && new Date(l.lastContacted).getMonth() === currentMonth).length;
        const convertedLeads = leads.filter(l => l.status === 'Đã chốt');
        const conversionRate = leads.length > 0 ? (convertedLeads.length / leads.length) * 100 : 0;
        
        const funnelData = [
            { value: leads.filter(l=>l.status === 'Mới').length, name: 'Mới', fill: '#3b82f6' },
            { value: leads.filter(l=>l.status === 'Đã liên hệ').length, name: 'Đã liên hệ', fill: '#8b5cf6' },
            { value: leads.filter(l=>l.status === 'Hẹn test').length, name: 'Hẹn test', fill: '#f59e0b' },
            { value: convertedLeads.length, name: 'Đã chốt', fill: '#10b981' },
        ];
        
        const admissionsStaff = staff.filter(s => Array.isArray(s.role) && s.role.includes('ADMISSIONS') || s.role.includes('CEO'));
        const performanceData = admissionsStaff.map(s => {
            const assignedLeads = leads.filter(l => l.assignedTo === s.name);
            const convertedCount = assignedLeads.filter(l => l.status === 'Đã chốt').length;
            return {
                name: s.name,
                'Leads đã chốt': convertedCount,
                'Tổng Leads': assignedLeads.length,
            };
        });

        return {
            totalLeads: leads.length,
            newLeadsThisMonth: newLeadsCount,
            convertedLeadsThisMonth: convertedLeads.filter(l => new Date(l.lastContacted).getMonth() === currentMonth).length,
            conversionRate: parseFloat(conversionRate.toFixed(1)),
            funnelData,
            performanceData,
        };
    }, [isClient, leads, staff]);
    
    if (!isClient || !overviewData) {
         return (
            <Section title="Tổng quan Tuyển sinh" icon={Megaphone}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        );
    }
    
    return (
        <Section title="Tổng quan Tuyển sinh" icon={Megaphone}>
            <div className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    <StatCard title="Tổng số Leads" value={overviewData.totalLeads} icon={Megaphone} color="bg-blue-500" />
                    <StatCard title="Leads mới (tháng)" value={overviewData.newLeadsThisMonth} icon={Users} color="bg-green-500" target={kpiTargets.marketing.newLeadsTarget} />
                    <StatCard title="Leads đã chốt (tháng)" value={overviewData.convertedLeadsThisMonth} icon={TrendingUp} color="bg-purple-500" />
                    <StatCard title="Tỷ lệ chuyển đổi" value={`${overviewData.conversionRate}%`} icon={BarChart3} color="bg-yellow-500" target={kpiTargets.admissions.conversionRateTarget} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Phễu chuyển đổi Leads</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <FunnelChart>
                                <Tooltip />
                                <Funnel dataKey="value" data={overviewData.funnelData} isAnimationActive>
                                    <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                                </Funnel>
                            </FunnelChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="lg:col-span-3 bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4">Hiệu suất nhân viên tư vấn</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={overviewData.performanceData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="Tổng Leads" fill="#8884d8" name="Tổng Leads" />
                                <Bar dataKey="Leads đã chốt" fill="#82ca9d" name="Leads đã chốt" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </Section>
    );
};
