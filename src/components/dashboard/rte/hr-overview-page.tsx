
"use client";
import React, { useMemo, useState, useEffect } from "react";
import { User, KpiTargets } from "@/lib/types";
import { Users, CheckCircle2, UserPlus, XCircle, Cake, Sparkles } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Bar } from "recharts";
import { BarChart3 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export const HROverviewPage = ({ staff, kpiTargets }: { staff: User[], kpiTargets: KpiTargets }) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const {
        activeCount,
        inactiveCount,
        newHiresThisMonth,
        departmentData,
        genderData,
        upcomingEvents,
        turnoverRate,
    } = useMemo(() => {
        if (!isClient) {
            return {
                activeCount: 0,
                inactiveCount: 0,
                newHiresThisMonth: 0,
                turnoverRate: 0,
                departmentData: [],
                genderData: [],
                upcomingEvents: [],
            };
        }
        const today = new Date();
        const currentMonth = today.getMonth();

        const active = staff.filter(s => s.status === 'ACTIVE');
        const inactive = staff.filter(s => s.status !== 'ACTIVE');
        
        const newHires = active.filter(s => {
            const startDate = new Date(s.startDate);
            return startDate.getMonth() === currentMonth && startDate.getFullYear() === today.getFullYear();
        }).length;
        
        const leaversThisMonth = inactive.length; // Simplified assumption
        const turnover = staff.length > 0 ? (leaversThisMonth / staff.length) * 100 : 0;

        const departments = active.reduce((acc, user) => {
            if (user.role) {
                const roles = Array.isArray(user.role) ? user.role : [user.role];
                roles.forEach(r => {
                    acc[r] = (acc[r] || 0) + 1;
                });
            }
            return acc;
        }, {} as Record<string, number>);
        const deptData = Object.entries(departments).map(([name, value]) => ({ name, value }));

        const genders = active.reduce((acc, user) => {
            if (user.gender) {
                acc[user.gender] = (acc[user.gender] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);
        const genData = Object.entries(genders).map(([name, count]) => ({ name, count }));

        const events = active.map(user => {
            const dob = new Date(user.dob);
            const startDate = new Date(user.startDate);
            const eventsInMonth = [];

            if (dob.getMonth() === currentMonth) {
                eventsInMonth.push({
                    type: 'birthday',
                    date: dob,
                    user,
                });
            }
            if (startDate.getMonth() === currentMonth && startDate.getFullYear() < today.getFullYear()) {
                eventsInMonth.push({
                    type: 'anniversary',
                    date: startDate,
                    user,
                    years: today.getFullYear() - startDate.getFullYear(),
                });
            }
            return eventsInMonth;
        }).flat().sort((a, b) => a.date.getDate() - b.date.getDate());

        return {
            activeCount: active.length,
            inactiveCount: inactive.length,
            newHiresThisMonth: newHires,
            turnoverRate: parseFloat(turnover.toFixed(1)),
            departmentData: deptData,
            genderData: genData,
            upcomingEvents: events,
        };
    }, [staff, isClient]);

    const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#6366F1'];
    
    const StatCard = ({ title, value, icon: Icon, color, target }: { title: string, value: string | number, icon: React.ElementType, color: string, target?: number }) => {
        const progress = target !== undefined && typeof value === 'number' ? (value / target) * 100 : undefined;
        return (
            <div className="bg-white p-5 rounded-xl border border-gray-200">
                <div className="flex items-start justify-between">
                    <div className={`p-3 rounded-full ${color}`}>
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

    const ChartContainer = ({ title, children }: { title: string, children: React.ReactNode }) => (
        <div className="bg-white p-5 rounded-xl border border-gray-200 h-[350px] flex flex-col">
            <h3 className="font-semibold text-gray-800 mb-4">{title}</h3>
            <div className="flex-grow">{children}</div>
        </div>
    );

    if (!isClient) {
        return (
             <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div className="bg-gray-200 animate-pulse h-32 rounded-xl"></div>
                    <div className="bg-gray-200 animate-pulse h-32 rounded-xl"></div>
                    <div className="bg-gray-200 animate-pulse h-32 rounded-xl"></div>
                    <div className="bg-gray-200 animate-pulse h-32 rounded-xl"></div>
                </div>
                 <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="bg-gray-200 animate-pulse h-[350px] rounded-xl"></div>
                         <div className="bg-gray-200 animate-pulse h-[350px] rounded-xl"></div>
                    </div>
                    <div className="lg:col-span-2 bg-gray-200 animate-pulse h-[350px] rounded-xl"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard title="Tổng số nhân sự" value={staff.length} icon={Users} color="bg-blue-500" />
                <StatCard title="Tuyển mới (tháng)" value={newHiresThisMonth} icon={UserPlus} color="bg-green-500" target={kpiTargets.hr.newHiresTarget} />
                <StatCard title="Tỷ lệ nghỉ việc" value={`${turnoverRate}%`} icon={XCircle} color="bg-red-500" target={kpiTargets.hr.turnoverRateTarget} />
                <StatCard title="Đang hoạt động" value={activeCount} icon={CheckCircle2} color="bg-yellow-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <ChartContainer title="Phân bổ nhân sự theo vai trò">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={departmentData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    nameKey="name"
                                >
                                    {departmentData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${value} nhân sự`} />
                                <Legend iconSize={10} />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartContainer>

                    <ChartContainer title="Phân bổ theo giới tính">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={genderData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={60} />
                                <Tooltip cursor={{fill: 'rgba(236, 253, 245, 0.5)'}} />
                                <Bar dataKey="count" fill="#34D399" name="Số lượng" barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </div>
                <div className="lg:col-span-2">
                    <div className="bg-white p-5 rounded-xl border border-gray-200 h-full">
                        <h3 className="font-semibold text-gray-800 mb-4">Sự kiện sắp tới ({new Date().toLocaleDateString('vi-VN', { month: 'long' })})</h3>
                        <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2">
                            {upcomingEvents.length > 0 ? (
                                upcomingEvents.map((event: any, index) => (
                                    <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${event.type === 'birthday' ? 'bg-pink-100 text-pink-600' : 'bg-amber-100 text-amber-600'}`}>
                                            {event.type === 'birthday' ? <Cake size={20} /> : <Sparkles size={20} />}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm text-gray-900">{event.user.name}</p>
                                            <p className="text-xs text-gray-600">
                                                {event.type === 'birthday'
                                                    ? `Sinh nhật, ${event.date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`
                                                    : `Kỷ niệm ${event.years} năm, ${event.date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}`
                                                }
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10 text-gray-500">
                                    <p>Không có sự kiện nào trong tháng này.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
