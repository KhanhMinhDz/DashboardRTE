
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { ChartBar, TrendingUp, Users, DollarSign, Loader2 } from 'lucide-react';
import { Section } from './ui-elements';
import { Invoice, Lead, Student } from '@/lib/types';
import { subDays, startOfMonth, endOfMonth, format, eachDayOfInterval } from 'date-fns';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Line,
  ComposedChart,
} from 'recharts';

const StatCard = ({ title, value, change, icon: Icon, color }: { title: string, value: string, change: string, icon: any, color: string }) => (
    <div className="bg-white p-5 rounded-xl border border-gray-200">
        <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
                 <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="text-white" size={20} />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">{title}</p>
                    <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
                </div>
            </div>
            <p className="text-xs text-green-600 font-semibold">{change}</p>
        </div>
    </div>
);

export const ConsolidatedReportsPage = ({ invoices, leads, students }: { invoices: Invoice[], leads: Lead[], students: Student[] | null }) => {
    const [isClient, setIsClient] = useState(false);
    
    useEffect(() => {
        setIsClient(true);
    }, []);

    const [dateRange, setDateRange] = useState({
      from: subDays(new Date(), 30),
      to: new Date(),
    });
    
    const setDatePreset = (preset: 'thisMonth' | 'lastMonth' | 'last90days') => {
        const now = new Date();
        if (preset === 'thisMonth') {
            setDateRange({ from: startOfMonth(now), to: endOfMonth(now) });
        } else if (preset === 'lastMonth') {
            const lastMonth = subDays(startOfMonth(now), 1);
            setDateRange({ from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) });
        } else {
            setDateRange({ from: subDays(now, 90), to: now });
        }
    };
    
    const filteredData = useMemo(() => {
        if (!isClient) return { dailyData: [], totals: { revenue: 0, newLeads: 0, newStudents: 0 } };
        
        const filteredInvoices = invoices.filter(i => new Date(i.issueDate) >= dateRange.from && new Date(i.issueDate) <= dateRange.to && i.status === 'Đã thanh toán');
        const filteredLeads = leads.filter(l => new Date(l.lastContacted) >= dateRange.from && new Date(l.lastContacted) <= dateRange.to);
        const filteredStudents = (students || []).filter(s => {
            const studentIdNumber = parseInt(s.id.split('S')[1]);
            if (isNaN(studentIdNumber)) return false; // Skip if ID format is unexpected
            const studentDate = new Date(studentIdNumber);
            return studentDate >= dateRange.from && studentDate <= dateRange.to;
        });
        
        const dailyMap = new Map<string, { revenue: number, newStudents: number }>();
        
        // Initialize all days in the range to ensure continuity in the chart
        const allDays = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });
        allDays.forEach(day => {
            dailyMap.set(format(day, 'yyyy-MM-dd'), { revenue: 0, newStudents: 0 });
        });

        filteredInvoices.forEach(inv => {
            const day = format(new Date(inv.issueDate), 'yyyy-MM-dd');
            if (dailyMap.has(day)) {
                dailyMap.get(day)!.revenue += inv.amount;
            }
        });
        
        filteredStudents.forEach(stu => {
            const studentIdNumber = parseInt(stu.id.split('S')[1]);
            const day = format(new Date(studentIdNumber), 'yyyy-MM-dd');
             if (dailyMap.has(day)) {
                dailyMap.get(day)!.newStudents += 1;
            }
        });

        const dailyData = Array.from(dailyMap.entries())
            .map(([date, data]) => ({ date: format(new Date(date), 'dd/MM'), 'Doanh thu': data.revenue, 'Học viên mới': data.newStudents }))
            .sort((a,b) => a.date.localeCompare(b.date, undefined, { numeric: true }));
        
        const totals = {
            revenue: filteredInvoices.reduce((sum, i) => sum + i.amount, 0),
            newLeads: filteredLeads.length,
            newStudents: filteredStudents.length,
        };
        
        return { dailyData, totals };

    }, [dateRange, invoices, leads, students, isClient]);

    const { totals, dailyData } = filteredData;
    const conversionRate = totals.newLeads > 0 ? ((totals.newStudents / totals.newLeads) * 100).toFixed(1) : '0.0';
    
    if (!isClient) {
         return (
            <Section title="Báo cáo hợp nhất" icon={ChartBar}>
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="animate-spin text-green-600" size={32} />
                </div>
            </Section>
        )
    }

    return (
        <Section title="Báo cáo hợp nhất" icon={ChartBar}>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 p-4 bg-white rounded-xl border border-gray-200">
                <div className="flex items-center gap-2 flex-wrap">
                    <button onClick={() => setDatePreset('thisMonth')} className="px-3 py-1.5 text-sm font-semibold bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">Tháng này</button>
                    <button onClick={() => setDatePreset('lastMonth')} className="px-3 py-1.5 text-sm font-semibold bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">Tháng trước</button>
                    <button onClick={() => setDatePreset('last90days')} className="px-3 py-1.5 text-sm font-semibold bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">90 ngày qua</button>
                </div>
                <div className="flex items-center gap-2">
                    <input type="date" value={format(dateRange.from, 'yyyy-MM-dd')} onChange={e => setDateRange(p => ({...p, from: new Date(e.target.value)}))} className="p-2 border border-gray-300 rounded-md text-sm"/>
                    <span>-</span>
                    <input type="date" value={format(dateRange.to, 'yyyy-MM-dd')} onChange={e => setDateRange(p => ({...p, to: new Date(e.target.value)}))} className="p-2 border border-gray-300 rounded-md text-sm"/>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                <StatCard title="Tổng doanh thu" value={`${(totals.revenue / 1000000).toFixed(1)}tr`} change="+5.2%" icon={DollarSign} color="bg-green-500" />
                <StatCard title="Leads mới" value={`${totals.newLeads}`} change="+12" icon={TrendingUp} color="bg-yellow-500" />
                <StatCard title="Học viên mới" value={`${totals.newStudents}`} change="+8" icon={Users} color="bg-blue-500" />
                <StatCard title="Tỷ lệ chuyển đổi" value={`${conversionRate}%`} change="-1.5%" icon={ChartBar} color="bg-purple-500" />
            </div>
            
             <div className="bg-white p-5 rounded-xl border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-4">Doanh thu và Học viên mới</h3>
                <ResponsiveContainer width="100%" height={400}>
                    <ComposedChart data={dailyData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" fontSize={12} />
                        <YAxis yAxisId="left" orientation="left" stroke="#82ca9d" label={{ value: 'Doanh thu (triệu VNĐ)', angle: -90, position: 'insideLeft' }} fontSize={12} tickFormatter={(val) => (val / 1000000).toFixed(1)} />
                        <YAxis yAxisId="right" orientation="right" stroke="#ff7300" label={{ value: 'Số lượng học viên', angle: -90, position: 'insideRight' }} fontSize={12} />
                        <Tooltip
                          formatter={(value, name) => {
                            if (name === 'Doanh thu') return [`${(Number(value) / 1000000).toFixed(2)} tr`, name];
                            if (name === 'Học viên mới') return [value, name];
                            return [value, name];
                          }}
                        />
                        <Legend />
                        <Bar yAxisId="left" dataKey="Doanh thu" fill="#82ca9d" barSize={20} />
                        <Line yAxisId="right" type="monotone" dataKey="Học viên mới" stroke="#ff7300" />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>

        </Section>
    );
};
