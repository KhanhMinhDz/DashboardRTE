

"use client";

import React from 'react';
import { Target, DollarSign, Users, TrendingUp, BarChart3, Save, Ticket } from 'lucide-react';
import { Section } from './ui-elements';
import { useToast } from '@/hooks/use-toast';
import { KpiTargets } from '@/lib/types';

const KpiInput = ({ label, value, onChange, unit, helpText }: { label: string, value: number, onChange: (val: number) => void, unit: string, helpText: string }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700">{label}</label>
        <div className="mt-1 relative rounded-md shadow-sm">
            <input
                type="number"
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="block w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">{unit}</span>
            </div>
        </div>
        <p className="mt-1 text-xs text-gray-500">{helpText}</p>
    </div>
);

const DepartmentKpiCard = ({ title, icon: Icon, children }: { title: string, icon: any, children: React.ReactNode }) => (
    <div className="bg-white p-6 rounded-xl border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
            <Icon className="text-green-700" size={20} />
            <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        </div>
        <div className="space-y-4">{children}</div>
    </div>
);

export const KpiSettingsPage = ({ department, kpiTargets, setKpiTargets }: { department: keyof KpiTargets; kpiTargets: KpiTargets, setKpiTargets: (targets: KpiTargets) => void }) => {
    const { toast } = useToast();

    const handleChange = (department: keyof KpiTargets, key: string, value: number) => {
        setKpiTargets({
            ...kpiTargets,
            [department]: {
                ...kpiTargets[department],
                [key]: value
            }
        });
    };

    const handleSave = () => {
        console.log("Saving KPIs for department:", department, kpiTargets[department]);
        toast({
            title: "Đã lưu cài đặt!",
            description: `Các mục tiêu KPI cho phòng ban đã được cập nhật.`,
        });
    };
    
    const departmentNameMap = {
        'finance': 'Tài chính',
        'marketing': 'Marketing',
        'admissions': 'Tuyển sinh',
        'academic': 'Học vụ',
        'hr': 'Nhân sự'
    }

    const renderDepartmentSettings = () => {
        switch(department) {
            case 'finance':
                return (
                    <DepartmentKpiCard title="Tài chính" icon={DollarSign}>
                        <KpiInput
                            label="Mục tiêu Doanh thu"
                            value={kpiTargets.finance.revenueTarget}
                            onChange={(val) => handleChange('finance', 'revenueTarget', val)}
                            unit="VNĐ"
                            helpText="Tổng doanh thu dự kiến thu về trong tháng."
                        />
                        <KpiInput
                            label="Tỷ suất Lợi nhuận Mục tiêu"
                            value={kpiTargets.finance.profitMarginTarget}
                            onChange={(val) => handleChange('finance', 'profitMarginTarget', val)}
                            unit="%"
                            helpText="Lợi nhuận mong muốn sau khi trừ các chi phí."
                        />
                         <KpiInput
                            label="Tỷ lệ thu hồi công nợ"
                            value={kpiTargets.finance.paymentCollectionRateTarget}
                            onChange={(val) => handleChange('finance', 'paymentCollectionRateTarget', val)}
                            unit="%"
                            helpText="Phần trăm hóa đơn được thanh toán đúng hạn."
                        />
                    </DepartmentKpiCard>
                );
            case 'marketing':
                return (
                    <DepartmentKpiCard title="Marketing" icon={Ticket}>
                        <KpiInput
                            label="Mục tiêu Leads mới"
                            value={kpiTargets.marketing.newLeadsTarget}
                            onChange={(val) => handleChange('marketing', 'newLeadsTarget', val)}
                            unit="Leads"
                            helpText="Số lượng học viên tiềm năng cần thu thập trong tháng."
                        />
                        <KpiInput
                            label="Chi phí mục tiêu cho mỗi Lead"
                            value={kpiTargets.marketing.costPerLeadTarget}
                            onChange={(val) => handleChange('marketing', 'costPerLeadTarget', val)}
                            unit="VNĐ"
                            helpText="Chi phí marketing tối đa để có được một lead mới."
                        />
                        <KpiInput
                            label="Lượt sử dụng Voucher"
                            value={kpiTargets.marketing.voucherUsageTarget}
                            onChange={(val) => handleChange('marketing', 'voucherUsageTarget', val)}
                            unit="lượt"
                            helpText="Tổng số lượt voucher được sử dụng thành công."
                        />
                    </DepartmentKpiCard>
                );
             case 'admissions':
                return (
                     <DepartmentKpiCard title="Tuyển sinh" icon={TrendingUp}>
                        <KpiInput
                            label="Tỷ lệ chuyển đổi mục tiêu"
                            value={kpiTargets.admissions.conversionRateTarget}
                            onChange={(val) => handleChange('admissions', 'conversionRateTarget', val)}
                            unit="%"
                            helpText="Phần trăm leads chuyển đổi thành học viên chính thức."
                        />
                         <KpiInput
                            label="Số lượng đăng ký mới mục tiêu"
                            value={kpiTargets.admissions.newEnrollmentsTarget}
                            onChange={(val) => handleChange('admissions', 'newEnrollmentsTarget', val)}
                            unit="học viên"
                            helpText="Số học viên mới nhập học thành công trong tháng."
                        />
                         <KpiInput
                            label="Doanh thu từ học viên mới"
                            value={kpiTargets.admissions.revenueFromNewStudentsTarget}
                            onChange={(val) => handleChange('admissions', 'revenueFromNewStudentsTarget', val)}
                            unit="VNĐ"
                            helpText="Tổng doanh thu từ các học viên mới ghi danh."
                        />
                    </DepartmentKpiCard>
                );
            case 'academic':
                return (
                    <DepartmentKpiCard title="Học vụ" icon={BarChart3}>
                        <KpiInput
                            label="Tỷ lệ chuyên cần mục tiêu"
                            value={kpiTargets.academic.attendanceRateTarget}
                            onChange={(val) => handleChange('academic', 'attendanceRateTarget', val)}
                            unit="%"
                            helpText="Tỷ lệ tham gia lớp học trung bình của toàn bộ học viên."
                        />
                         <KpiInput
                            label="Sĩ số trung bình mục tiêu"
                            value={kpiTargets.academic.avgClassSizeTarget}
                            onChange={(val) => handleChange('academic', 'avgClassSizeTarget', val)}
                            unit="HV/lớp"
                            helpText="Số lượng học viên trung bình trong mỗi lớp học."
                        />
                         <KpiInput
                            label="Tỷ lệ tái đăng ký"
                            value={kpiTargets.academic.reEnrollmentRateTarget}
                            onChange={(val) => handleChange('academic', 'reEnrollmentRateTarget', val)}
                            unit="%"
                            helpText="Phần trăm học viên hoàn thành khóa cũ và đăng ký khóa mới."
                        />
                    </DepartmentKpiCard>
                );
            case 'hr':
                 return (
                    <DepartmentKpiCard title="Nhân sự" icon={Users}>
                        <KpiInput
                            label="Mục tiêu Tuyển mới"
                            value={kpiTargets.hr.newHiresTarget}
                            onChange={(val) => handleChange('hr', 'newHiresTarget', val)}
                            unit="nhân sự"
                            helpText="Số lượng nhân viên mới cần tuyển dụng trong tháng."
                        />
                        <KpiInput
                            label="Tỷ lệ nghỉ việc mục tiêu"
                            value={kpiTargets.hr.turnoverRateTarget}
                            onChange={(val) => handleChange('hr', 'turnoverRateTarget', val)}
                            unit="%"
                            helpText="Tỷ lệ nhân viên nghỉ việc trên tổng số nhân viên (hàng năm)."
                        />
                         <KpiInput
                            label="Tỷ lệ hoàn thành training"
                            value={kpiTargets.hr.trainingCompletionRateTarget}
                            onChange={(val) => handleChange('hr', 'trainingCompletionRateTarget', val)}
                            unit="%"
                            helpText="Phần trăm nhân viên hoàn thành các khóa đào tạo bắt buộc."
                        />
                    </DepartmentKpiCard>
                );
            default:
                return <p>Phòng ban không hợp lệ.</p>
        }
    }


    return (
        <Section
            title={`Thiết lập KPIs: ${departmentNameMap[department]}`}
            icon={Target}
            actions={
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold"
                >
                    <Save size={16} />
                    Lưu thay đổi
                </button>
            }
        >
            <p className="text-sm text-gray-600 mb-6">
                Đặt ra các mục tiêu hàng tháng cho phòng ban này. Các số liệu sẽ được dùng để so sánh với hiệu suất thực tế trên các trang tổng quan.
            </p>
            <div className="max-w-2xl mx-auto">
                {renderDepartmentSettings()}
            </div>
        </Section>
    );
};
