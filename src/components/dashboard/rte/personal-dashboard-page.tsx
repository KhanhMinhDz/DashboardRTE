'use client';
import { User, ClassInfo, AttendanceRecord, IndividualKpi, HourlyPayslip, PermanentPayslip, Appointment, Permission } from '@/lib/types';
import { ScheduleParser, hasPermissions } from '@/lib/utils';
import { BarChart3, Bell, BookOpen, Calendar, CheckSquare, Clock, ClipboardCheck, FileText, GraduationCap, Mail, Megaphone, Phone, School, CheckCircle2, User as UserIcon, Target, Calculator, PlusCircle } from 'lucide-react';
import React, { useMemo, useState, useEffect } from 'react';
import { Progress } from "@/components/ui/progress";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, addDays, addMonths, subMonths, isSameDay, getDay } from 'date-fns';
import { vi } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Dot } from 'lucide-react';
import { departmentManagement } from '@/lib/rbac-config';

const StatCard = ({ icon: Icon, label, value, color }: { icon: React.ElementType, label: string, value: string | number, color: string }) => (
    <div className="flex items-center p-4 bg-white rounded-xl border border-gray-200">
        <div className={`p-3 rounded-lg ${color}`}>
            <Icon size={20} className="text-white"/>
        </div>
        <div className="ml-4">
            <p className="text-sm text-gray-600 font-medium">{label}</p>
            <p className="text-xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

const KpiStatusBadge = ({ status }: { status: 'Chưa bắt đầu' | 'Đang tiến hành' | 'Hoàn thành' | 'Quá hạn' }) => {
    const styles = {
        'Hoàn thành': 'bg-green-100 text-green-800',
        'Đang tiến hành': 'bg-blue-100 text-blue-800',
        'Chưa bắt đầu': 'bg-gray-100 text-gray-800',
        'Quá hạn': 'bg-red-100 text-red-800',
    };
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`}>{status}</span>;
}

const getKpiStatus = (kpi: IndividualKpi) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const deadlineDate = new Date(kpi.deadline);
    if (kpi.actualValue >= kpi.targetValue) return 'Hoàn thành';
    if (today > deadlineDate) return 'Quá hạn';
    if (kpi.actualValue > 0) return 'Đang tiến hành';
    return 'Chưa bắt đầu';
}

const DayView = ({ events, currentDate }: { events: any[], currentDate: Date }) => {
    const dayEvents = useMemo(() => {
        return events
            .filter(e => isSameDay(new Date(e.date), currentDate))
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
    }, [events, currentDate]);

    const getEventColor = (type: string) => {
        switch (type) {
            case 'class': return 'border-green-500 bg-green-50';
            case 'appointment': return 'border-blue-500 bg-blue-50';
            case 'call': return 'border-orange-500 bg-orange-50';
            case 'meeting': return 'border-purple-500 bg-purple-50';
            case 'note': return 'border-gray-500 bg-gray-50';
            default: return 'border-gray-500 bg-gray-50';
        }
    };
    
    const getEventTypeLabel = (type: string) => {
        switch (type) {
            case 'class': return 'Lớp học';
            case 'appointment': return 'Lịch hẹn chung';
            case 'call': return 'Lịch gọi tư vấn';
            case 'meeting': return 'Lịch hẹn trực tiếp';
            case 'note': return 'Ghi chú cá nhân';
            default: return 'Sự kiện';
        }
    }
    
    return (
        <div className="space-y-3 pr-2 overflow-y-auto max-h-[360px]">
            {dayEvents.length > 0 ? dayEvents.map(event => (
                <div key={event.id} className={`p-3 rounded-lg border-l-4 ${getEventColor(event.type)}`}>
                    <div className="flex justify-between items-center">
                        <p className="font-semibold text-gray-800">{event.title}</p>
                        <p className="text-sm font-mono text-gray-600">{event.startTime}</p>
                    </div>
                     <p className="text-xs text-gray-500 mt-1">{getEventTypeLabel(event.type)}</p>
                </div>
            )) : <p className="text-center text-gray-500 pt-16">Không có sự kiện nào cho ngày này.</p>}
        </div>
    );
};

const WeekView = ({ events, currentDate }: { events: any[], currentDate: Date }) => {
    const weekDays = eachDayOfInterval({
        start: startOfWeek(currentDate, { weekStartsOn: 1 }),
        end: endOfWeek(currentDate, { weekStartsOn: 1 }),
    });

     const getEventColor = (type: string) => {
        switch (type) {
            case 'class': return 'bg-green-100 text-green-900';
            case 'appointment': return 'bg-blue-100 text-blue-900';
            case 'call': return 'bg-orange-100 text-orange-900';
            case 'meeting': return 'bg-purple-100 text-purple-900';
            case 'note': return 'bg-gray-200 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="grid grid-cols-7 gap-1">
            {weekDays.map(day => {
                const dayEvents = events
                    .filter(e => isSameDay(new Date(e.date), day))
                    .sort((a, b) => a.startTime.localeCompare(b.startTime));
                const isDayToday = isToday(day);
                return (
                    <div key={day.toISOString()} className="border rounded-lg p-1.5 h-48 overflow-y-auto text-xs bg-white">
                        <span className={`flex items-center justify-center w-6 h-6 rounded-full ${isDayToday ? 'bg-green-600 text-white font-bold' : ''}`}>
                            {format(day, 'd')}
                        </span>
                        <div className="mt-1 space-y-1">
                             {dayEvents.map(event => (
                                <div key={event.id} className={`flex items-center gap-1 p-1 rounded ${getEventColor(event.type)}`}>
                                    <Dot className="flex-shrink-0" size={16}/>
                                    <p className="truncate text-xs">{event.title}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const MonthView = ({ events, currentDate }: { events: any[], currentDate: Date }) => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const getEventColor = (type: string) => {
        switch (type) {
            case 'class': return 'text-green-600';
            case 'appointment': return 'text-blue-600';
            case 'call': return 'text-orange-600';
            case 'meeting': return 'text-purple-600';
            case 'note': return 'text-gray-600';
            default: return 'text-gray-500';
        }
    };
    
    const eventsByDate = useMemo(() => {
        const map = new Map<string, any[]>();
        events.forEach(event => {
            const dateKey = event.date;
            if (!map.has(dateKey)) map.set(dateKey, []);
            map.get(dateKey)?.push(event);
        });
        return map;
    }, [events]);

    return (
        <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => {
                const dateKey = format(day, 'yyyy-MM-dd');
                const dayEvents = eventsByDate.get(dateKey) || [];
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isDayToday = isToday(day);

                return (
                    <div key={index} className={`border rounded-lg p-1.5 h-28 overflow-y-auto text-xs ${isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'}`}>
                        <span className={`flex items-center justify-center w-6 h-6 rounded-full ${isDayToday ? 'bg-green-600 text-white font-bold' : ''}`}>
                            {format(day, 'd')}
                        </span>
                        <div className="mt-1 space-y-1">
                             {dayEvents.map(event => (
                                <div key={event.id} className="flex items-center gap-1">
                                    <Dot className={`flex-shrink-0 ${getEventColor(event.type)}`} size={16}/>
                                    <p className="truncate text-gray-800">{event.title}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const PersonalCalendarView = ({ user, classes, appointments, onAddAppointment }: { user: User, classes: ClassInfo[], appointments: Appointment[], onAddAppointment: () => void }) => {
    const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('day');
    const [currentDate, setCurrentDate] = useState(new Date());

    const allEvents = useMemo(() => {
        const classEvents = classes.flatMap(cls => {
            if (cls.teacher === user.name || cls.ta === user.name) {
                const schedule = ScheduleParser.parse(cls.schedule);
                if (schedule) {
                    // Create events for a wider range to be safe
                    const eventRangeStart = startOfWeek(startOfMonth(currentDate), {weekStartsOn: 1});
                    const eventRangeEnd = endOfWeek(endOfMonth(currentDate), {weekStartsOn: 1});
                    const dateArray = eachDayOfInterval({start: eventRangeStart, end: eventRangeEnd });

                    return dateArray
                        .filter(day => schedule.days.includes(getDay(day)))
                        .map(day => ({
                            id: `${cls.classCode}-${format(day, 'yyyy-MM-dd')}`,
                            type: 'class',
                            date: format(day, 'yyyy-MM-dd'),
                            startTime: schedule.timeRange ? `${Math.floor(schedule.timeRange.start/60).toString().padStart(2,'0')}:${(schedule.timeRange.start%60).toString().padStart(2,'0')}` : 'N/A',
                            endTime: schedule.timeRange ? `${Math.floor(schedule.timeRange.end/60).toString().padStart(2,'0')}:${(schedule.timeRange.end%60).toString().padStart(2,'0')}` : 'N/A',
                            title: cls.classCode,
                            details: `Lớp ${cls.courseName}`
                        }));
                }
            }
            return [];
        }).filter(Boolean) as any[];

        const appointmentEvents = appointments.filter(app => app.assignedTo === user.name).map(app => ({
            id: app.id,
            type: app.type, // call, meeting, note
            date: app.appointmentDate,
            startTime: app.appointmentTime,
            endTime: '', // Appointments might not have end times
            title: app.leadName,
            details: `Loại: ${app.type}`
        }));

        return [...classEvents, ...appointmentEvents];
    }, [classes, appointments, user, currentDate]);
    
    const navigateDate = (amount: number) => {
        if (viewMode === 'day') setCurrentDate(prev => addDays(prev, amount));
        if (viewMode === 'week') setCurrentDate(prev => addDays(prev, amount * 7));
        if (viewMode === 'month') setCurrentDate(prev => addMonths(prev, amount));
    };

    const headerFormat = useMemo(() => {
        if (viewMode === 'day') return format(currentDate, "dd/MM/yyyy");
        if (viewMode === 'week') return `Tuần ${format(currentDate, 'w, yyyy', { locale: vi })}`;
        return format(currentDate, 'MMMM yyyy', { locale: vi });
    }, [viewMode, currentDate]);


    return (
         <div className="bg-white p-5 rounded-xl border border-gray-200">
             <div className="flex justify-between items-center mb-4">
                 <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                     {(['day', 'week', 'month'] as const).map(v => (
                        <button key={v} onClick={() => setViewMode(v)} className={`px-3 py-1 text-sm font-semibold rounded-md ${viewMode === v ? 'bg-white shadow' : 'text-gray-600'}`}>
                           {v === 'day' ? 'Ngày' : v === 'week' ? 'Tuần' : 'Tháng'}
                        </button>
                     ))}
                 </div>
                 <div className="flex items-center gap-2">
                    <button onClick={() => navigateDate(-1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronLeft /></button>
                    <span className="font-semibold text-gray-800 capitalize w-48 text-center text-lg">{headerFormat}</span>
                    <button onClick={() => navigateDate(1)} className="p-2 rounded-full hover:bg-gray-100"><ChevronRight /></button>
                 </div>
                 <button onClick={onAddAppointment} className="flex items-center gap-1.5 text-sm font-semibold text-green-700 hover:text-green-900">
                    <PlusCircle size={16}/> Tạo sự kiện
                </button>
            </div>
             <div className="border-t pt-4">
                {viewMode === 'day' && <DayView events={allEvents} currentDate={currentDate} />}
                {viewMode === 'week' && <WeekView events={allEvents} currentDate={currentDate} />}
                {viewMode === 'month' && <MonthView events={allEvents} currentDate={currentDate} />}
             </div>
        </div>
    );
};


export const PersonalDashboardPage = ({ currentUser, classes = [], attendanceHistory = [], hourlyPayslips = [], permanentPayslips = [], appointments = [], onViewProfile, onOpenLeaveForm, onNavigate, onViewPayslip, onAddAppointment }: { 
    currentUser: User | null, 
    classes: ClassInfo[], 
    attendanceHistory: AttendanceRecord[],
    hourlyPayslips: HourlyPayslip[],
    permanentPayslips: PermanentPayslip[],
    appointments: Appointment[],
    onViewProfile: () => void, 
    onOpenLeaveForm: () => void, 
    onNavigate: (href: string) => void,
    onViewPayslip: (payslip: HourlyPayslip | PermanentPayslip) => void,
    onAddAppointment: () => void,
}) => {
    const [isClient, setIsClient] = useState(false);
    const [userKpis, setUserKpis] = useState<IndividualKpi[]>([]);

    useEffect(() => {
        setIsClient(true);
        if (currentUser?.individualKpis) {
            setUserKpis(currentUser.individualKpis);
        }
    }, [currentUser]);
    
    const userStats = useMemo(() => {
        if (!isClient || !currentUser || !attendanceHistory) return null;

        const userClasses = classes.filter(c => c.teacher === currentUser.name || c.ta === currentUser.name);
        const activeClasses = userClasses.filter(c => c.status === 'Đang diễn ra');
        const activeClassCodes = new Set(activeClasses.map(c => c.classCode));
        
        const teachingHoursThisMonth = activeClasses.length * 1.5 * 8; // Simplified assumption

        const currentMonthStr = new Date().toISOString().slice(0, 7);
        const relevantHistory = attendanceHistory.filter(rec => 
            activeClassCodes.has(rec.classCode) && rec.date.startsWith(currentMonthStr)
        );
        
        const totalPresent = relevantHistory.filter(r => r.status === 'Present' || r.status === 'Late').length;
        const totalSessions = relevantHistory.length;
        const avgAttendance = totalSessions > 0 ? `${((totalPresent / totalSessions) * 100).toFixed(0)}%` : "N/A";
        
        return {
            activeClassCount: activeClasses.length,
            teachingHours: teachingHoursThisMonth.toFixed(0),
            avgAttendanceRate: avgAttendance,
        };
    }, [currentUser, classes, attendanceHistory, isClient]);

    const handleKpiActualValueChange = (kpiId: string, value: number) => {
        setUserKpis(prevKpis => 
            prevKpis.map(kpi => kpi.id === kpiId ? {...kpi, actualValue: value} : kpi)
        );
    };

    const isManager = useMemo(() => {
        if (!currentUser) return false;
        const managementPermissions = Object.keys(departmentManagement) as Permission[];
        return managementPermissions.some(p => hasPermissions(currentUser, [p]));
    }, [currentUser]);
    
    const PayslipNotification = () => {
        const latestPayslip = useMemo(() => {
            if (!currentUser) return null;
            if (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA')) {
                return hourlyPayslips.filter(p => p.employeeId === currentUser?.id).sort((a,b) => b.year - a.year || b.month - a.month)[0];
            }
            return permanentPayslips.filter(p => p.employeeId === currentUser?.id).sort((a,b) => b.year - a.year || b.month - a.month)[0];
        }, [currentUser, hourlyPayslips, permanentPayslips]);
        
        if (!latestPayslip) return null;
        
        const isHourly = 'totalPay' in latestPayslip;
        const amount = isHourly ? latestPayslip.totalPay : latestPayslip.finalSalary;
        const colors = { bg: 'bg-blue-50', border: 'border-blue-200', iconBg: 'bg-blue-100', iconText: 'text-blue-600', button: 'bg-blue-600 hover:bg-blue-700' };

        return (
            <div className={`flex flex-col gap-3 p-4 ${colors.bg} rounded-lg border ${colors.border}`}>
                <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${colors.iconBg} ${colors.iconText}`}>
                        <FileText size={20} />
                    </div>
                    <div>
                        <p className={`text-sm font-semibold`}>Bảng lương tháng {latestPayslip.month}/{latestPayslip.year} đã có</p>
                        <p className="text-sm text-gray-700 mt-1">Số tiền thực lãnh: {amount.toLocaleString('vi-VN')} VNĐ</p>
                    </div>
                </div>
                <button 
                    onClick={() => onViewPayslip(latestPayslip)} 
                    className={`w-full ${colors.button} text-white px-3 py-1.5 text-sm font-semibold rounded-lg`}
                >
                    Xem chi tiết
                </button>
            </div>
        );
    };

    const DynamicNotifications = () => {
        const notifications = [];
        
        // Payroll reminder for Finance/CEO
        const today = new Date();
        const dayOfMonth = today.getDate();
        if ((currentUser?.role.includes('FINANCE') || currentUser?.role.includes('CEO')) && dayOfMonth >= 25) {
             notifications.push({
                id: 'run-payroll',
                icon: Calculator,
                title: `Đã đến kỳ tính lương tháng ${today.getMonth() + 1}`,
                description: 'Hãy thực hiện chấm công và tính lương cho nhân viên.',
                action: () => onNavigate('/finance/payroll-permanent'),
                actionText: 'Tới trang tính lương',
                color: 'orange'
            });
        }
        
         const otherNotifications = [
            { id: 'leave-approved', icon: CheckCircle2, text: "Yêu cầu nghỉ phép ngày 20/09 đã được duyệt.", time: "1 ngày trước", color: "text-green-500 bg-green-100" },
            { id: 'new-student', icon: UserIcon, text: "Lớp KST01-25 có học viên mới: Lê Văn C.", time: "2 ngày trước", color: "text-purple-500 bg-purple-100" },
        ];
        
        const colorMap = {
            blue: { bg: 'bg-blue-50', border: 'border-blue-200', iconBg: 'bg-blue-100', iconText: 'text-blue-600', button: 'bg-blue-600 hover:bg-blue-700' },
            orange: { bg: 'bg-orange-50', border: 'border-orange-200', iconBg: 'bg-orange-100', iconText: 'text-orange-600', button: 'bg-orange-600 hover:bg-orange-700' },
        }

        return (
            <div className="space-y-3">
                <PayslipNotification />
                {notifications.map(notif => {
                    const colors = colorMap[notif.color as keyof typeof colorMap];
                    return (
                    <div key={notif.id} className={`flex flex-col gap-3 p-4 ${colors.bg} rounded-lg border ${colors.border}`}>
                        <div className="flex items-start gap-4">
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${colors.iconBg} ${colors.iconText}`}>
                                <notif.icon size={20} />
                            </div>
                            <div>
                                <p className={`text-sm font-semibold`}>{notif.title}</p>
                                <p className="text-sm text-gray-700 mt-1">{notif.description}</p>
                            </div>
                        </div>
                        {notif.action && (
                            <button 
                                onClick={notif.action} 
                                className={`w-full ${colors.button} text-white px-3 py-1.5 text-sm font-semibold rounded-lg`}
                            >
                                {notif.actionText}
                            </button>
                        )}
                    </div>
                )})}
                 {otherNotifications.map(notif => {
                    const Icon = notif.icon;
                    return (
                    <div key={notif.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${notif.color}`}>
                            <Icon size={20} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-800">{notif.text}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{notif.time}</p>
                        </div>
                    </div>
                    );
                })}
            </div>
        )
    }


    if (!currentUser) {
        return (
            <div className="flex flex-col items-center justify-center h-64 bg-white/50 rounded-2xl border border-green-200">
                <UserIcon className="animate-spin text-green-600" size={32} />
                <p className="mt-4 text-gray-600">Đang tải dữ liệu người dùng...</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Chào mừng trở lại, {currentUser.name.split(' ').slice(-1).join(' ')}!</h1>
                <p className="text-gray-600 mt-1">Đây là không gian làm việc của bạn, chúc bạn một ngày làm việc hiệu quả.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {userStats && (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA')) && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <StatCard icon={GraduationCap} label="Lớp đang dạy" value={userStats.activeClassCount} color="bg-blue-500" />
                            <StatCard icon={Clock} label="Giờ dạy (tháng)" value={userStats.teachingHours} color="bg-purple-500" />
                            <StatCard icon={BarChart3} label="Chuyên cần TB" value={userStats.avgAttendanceRate} color="bg-green-500" />
                        </div>
                    )}

                    <PersonalCalendarView user={currentUser} classes={classes} appointments={appointments} onAddAppointment={onAddAppointment} />
                    
                    {userKpis && userKpis.length > 0 && (
                        <div className="bg-white p-5 rounded-xl border border-gray-200">
                             <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><Target size={18}/> Mục tiêu của tôi</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {userKpis.map(kpi => {
                                    const status = getKpiStatus(kpi);
                                    const progress = kpi.targetValue > 0 ? (kpi.actualValue / kpi.targetValue) * 100 : 0;
                                    return (
                                    <div key={kpi.id} className="p-4 border rounded-lg bg-gray-50/50">
                                        <div className="flex justify-between items-start">
                                            <p className="font-semibold text-gray-800 text-sm pr-2">{kpi.title}</p>
                                            <KpiStatusBadge status={status} />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">Hạn: {new Date(kpi.deadline).toLocaleDateString('vi-VN')}</p>
                                        
                                        <div className="mt-3">
                                            <div className="flex justify-between items-center mb-1">
                                                <label htmlFor={`kpi-actual-${kpi.id}`} className="text-xs font-medium text-gray-600">Cập nhật kết quả:</label>
                                                <span className="text-xs font-semibold text-gray-500">Mục tiêu: {kpi.targetValue} {kpi.unit}</span>
                                            </div>
                                            <input
                                                id={`kpi-actual-${kpi.id}`}
                                                type="number"
                                                value={kpi.actualValue || ''}
                                                onChange={(e) => handleKpiActualValueChange(kpi.id, Number(e.target.value))}
                                                className="w-full p-1.5 border rounded-md text-sm text-center font-bold"
                                            />
                                            <Progress value={progress} className="h-2 mt-2" />
                                        </div>
                                    </div>
                                    )
                                })}
                             </div>
                        </div>
                    )}
                    
                    <div className="bg-white p-5 rounded-xl border border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2"><Bell size={18}/> Thông báo & Nhiệm vụ</h3>
                        <DynamicNotifications />
                    </div>
                </div>

                <div className="space-y-6 self-start">
                    <div className="bg-white p-5 rounded-xl border border-gray-200">
                        <div className="flex flex-col items-center">
                            <div className="relative w-24 h-24">
                                <img src={currentUser.profilePictureUrl || 'https://placehold.co/150x150/e2e8f0/4a5568?text=...'} alt={currentUser.name} className={`w-24 h-24 rounded-full object-cover border-4 ${isManager ? 'border-red-400' : 'border-green-400'}`} />
                                {isManager && (
                                     <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                                        <span className="px-3 py-1 text-xs font-bold text-white bg-red-500 rounded-full border-2 border-white shadow">Manager</span>
                                    </div>
                                )}
                            </div>
                            <h3 className="mt-4 text-xl font-bold text-gray-800">{currentUser.name}</h3>
                            <p className="text-sm text-gray-500">{currentUser.position}</p>
                            <div className="mt-2 flex flex-wrap gap-1 justify-center">
                                {Array.isArray(currentUser.role) ? currentUser.role.map(r => (
                                    <span key={r} className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">{r}</span>
                                )) : <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">{currentUser.role}</span>}
                            </div>
                        </div>
                        <div className="mt-6 border-t pt-4 space-y-3 text-sm">
                            <div className="flex items-center gap-3 text-gray-700"> <Mail size={16} className="text-gray-400"/> <span>{currentUser.email}</span> </div>
                            <div className="flex items-center gap-3 text-gray-700"> <Phone size={16} className="text-gray-400"/> <span>{currentUser.phone}</span> </div>
                            <div className="flex items-center gap-3 text-gray-700"> <School size={16} className="text-gray-400"/> <span>Ngày vào làm: {new Date(currentUser.startDate).toLocaleDateString('vi-VN')}</span> </div>
                        </div>
                         <button onClick={onViewProfile} className="mt-4 w-full bg-green-600 text-white py-2 font-semibold rounded-lg hover:bg-green-700">Xem hồ sơ đầy đủ</button>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200">
                         <h3 className="font-semibold text-gray-800 mb-4">Truy cập nhanh</h3>
                         <div className="grid grid-cols-2 gap-3">
                             <button onClick={() => onNavigate('/academic/attendance')} className="flex flex-col items-center justify-center p-3 bg-gray-50 hover:bg-green-100 rounded-lg">
                                 <CheckSquare className="text-green-600 mb-1.5" size={22}/>
                                 <span className="text-xs font-semibold text-gray-700 text-center">Điểm danh</span>
                             </button>
                              <button onClick={() => onNavigate('/finance/payroll-permanent')} className="flex flex-col items-center justify-center p-3 bg-gray-50 hover:bg-blue-100 rounded-lg">
                                 <FileText className="text-blue-600 mb-1.5" size={22}/>
                                 <span className="text-xs font-semibold text-gray-700 text-center">Bảng lương</span>
                             </button>
                              <button onClick={onOpenLeaveForm} className="flex flex-col items-center justify-center p-3 bg-gray-50 hover:bg-yellow-100 rounded-lg">
                                 <ClipboardCheck className="text-yellow-600 mb-1.5" size={22}/>
                                 <span className="text-xs font-semibold text-gray-700 text-center">Xin nghỉ phép</span>
                             </button>
                             <button onClick={() => onNavigate('/academic/resources')} className="flex flex-col items-center justify-center p-3 bg-gray-50 hover:bg-purple-100 rounded-lg">
                                 <BookOpen className="text-purple-600 mb-1.5" size={22}/>
                                 <span className="text-xs font-semibold text-gray-700 text-center">Tài nguyên</span>
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
