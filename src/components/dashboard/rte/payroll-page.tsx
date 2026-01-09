

'use client';

import { useState } from "react";
import { Calculator, Loader2, FileText, BadgeDollarSign, Printer } from "lucide-react";
import { Section, Modal } from "./ui-elements";
import type { HourlyPayslip, PermanentPayslip, User } from "@/lib/types";
import { hasPermissions } from "@/lib/utils";

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};


export const PayslipDetailModal = ({ payslip, onClose }: { payslip: HourlyPayslip | PermanentPayslip; onClose: () => void; }) => {
  const isHourly = 'hourlyRate' in payslip;

  return (
    <Modal title={`Chi tiết Phiếu lương tháng ${payslip.month}/${payslip.year}`} onClose={onClose}>
      <div className="printable-content space-y-6">
        <div className="p-6 border rounded-xl bg-gray-50">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-bold text-gray-800">PHIẾU LƯƠNG THÁNG {payslip.month}/{payslip.year}</h3>
              <p className="text-sm text-gray-500">Mã phiếu lương: {payslip.payslipId}</p>
            </div>
            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${payslip.status === "Đã thanh toán" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
              {payslip.status}
            </span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Nhân sự:</p>
              <p className="font-semibold text-gray-900">{payslip.employeeName}</p>
              <p className="text-xs text-gray-500">{Array.isArray(payslip.employeeRole) ? payslip.employeeRole.join(', ') : payslip.employeeRole}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Trung tâm:</p>
              <p className="font-semibold text-gray-900">RTEdu Hub</p>
              <p className="text-xs text-gray-500">123 Đường ABC, Quận 1, TP. HCM</p>
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <h4 className="font-semibold mb-2 text-gray-700">Chi tiết lương</h4>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left font-medium py-2">Diễn giải</th>
                <th className="text-right font-medium py-2">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {isHourly ? (
                <>
                  <tr>
                    <td className="py-2">Lương theo giờ ({payslip.teachingHours.toFixed(1)} giờ x {formatCurrency(payslip.hourlyRate)})</td>
                    <td className="text-right py-2">{formatCurrency(payslip.totalPay)}</td>
                  </tr>
                </>
              ) : (
                <>
                  <tr><td className="py-2">Lương cơ bản</td><td className="text-right py-2">{formatCurrency(payslip.baseSalary)}</td></tr>
                  <tr><td className="py-2 text-green-600">Thưởng / Phụ cấp</td><td className="text-right py-2 text-green-600">{formatCurrency(payslip.bonus)}</td></tr>
                  <tr><td className="py-2 text-red-600">Các khoản khấu trừ</td><td className="text-right py-2 text-red-600">-{formatCurrency(payslip.deductions)}</td></tr>
                </>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-bold">
                <td className="text-right py-3">THỰC LÃNH:</td>
                <td className="text-right py-3 text-lg text-green-700">{formatCurrency(isHourly ? payslip.totalPay : payslip.finalSalary)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        {!isHourly && payslip.notes && (
          <div>
            <p className="text-sm font-medium text-gray-600">Ghi chú từ phòng tài chính:</p>
            <p className="text-sm text-gray-800 p-2 bg-gray-50 rounded-md">{payslip.notes}</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-end gap-3 border-t pt-4 no-print">
        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
        <button type="button" onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Printer size={16} />
          In phiếu lương
        </button>
      </div>
    </Modal>
  );
};


export const HourlyPayrollPage = ({
  payslips,
  onRunPayroll,
  selectedDate,
  onSelectedDateChange,
  currentUser,
}: {
  payslips: HourlyPayslip[];
  onRunPayroll: (month: number, year: number) => void;
  selectedDate: string;
  onSelectedDateChange: (value: string) => void;
  currentUser: User | null;
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleRunPayroll = () => {
    setIsLoading(true);
    const [year, month] = selectedDate.split("-").map(Number);
    setTimeout(() => {
      onRunPayroll(month, year);
      setIsLoading(false);
    }, 1000); // Giả lập thời gian tính toán
  };

  return (
    <Section title="Bảng lương theo giờ" icon={FileText}>
      {hasPermissions(currentUser, ["RUN_PAYROLL"]) && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 p-4 bg-white rounded-xl border border-gray-200">
          <div className="flex items-center gap-3">
            <label className="font-medium text-gray-700">Chọn tháng:</label>
            <input
              type="month"
              value={selectedDate}
              onChange={(e) => onSelectedDateChange(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <button
            onClick={handleRunPayroll}
            disabled={isLoading}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:bg-gray-400 disabled:cursor-wait"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Calculator size={16} />
            )}
            {isLoading
              ? "Đang tính lương..."
              : `Tính lương tháng ${selectedDate.split("-")[1]}`}
          </button>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
            <tr>
              <th scope="col" className="px-6 py-3">
                Nhân sự
              </th>
              <th scope="col" className="px-6 py-3 text-center">
                Số buổi dạy
              </th>
              <th scope="col" className="px-6 py-3 text-center">
                Tổng giờ dạy
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                Lương/giờ
              </th>
              <th scope="col" className="px-6 py-3 text-right">
                Tổng lương
              </th>
              <th scope="col" className="px-6 py-3 text-center">
                Trạng thái
              </th>
            </tr>
          </thead>
          <tbody>
            {payslips.length > 0 ? (
              payslips.map((p) => (
                <tr key={p.payslipId} className="bg-white border-b hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {p.employeeName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {Array.isArray(p.employeeRole) ? p.employeeRole.join(', ') : p.employeeRole} - {p.employeeId}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-medium">
                    {p.teachingSessions}
                  </td>
                  <td className="px-6 py-4 text-center font-medium">
                    {p.teachingHours.toFixed(1)} giờ
                  </td>
                  <td className="px-6 py-4 text-right font-mono">
                    {formatCurrency(p.hourlyRate)}
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-green-700">
                    {formatCurrency(p.totalPay)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${p.status === "Đã thanh toán"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                        }`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">
                  <p className="font-semibold text-lg">Chưa có dữ liệu lương.</p>
                  <p>{hasPermissions(currentUser, ["RUN_PAYROLL"]) ? 'Vui lòng chọn tháng và nhấn "Tính lương" để bắt đầu.' : 'Phòng tài chính chưa cập nhật dữ liệu lương cho tháng này.'}</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Section>
  );
};

export const PermanentStaffPayrollPage = ({
  payslips,
  setPayslips,
  onRunPayroll,
  selectedDate,
  onSelectedDateChange,
  onPersistPayslip,
  currentUser,
}: {
  payslips: PermanentPayslip[];
  setPayslips: React.Dispatch<React.SetStateAction<PermanentPayslip[]>>;
  onRunPayroll: (month: number, year: number) => void;
  selectedDate: string;
  onSelectedDateChange: (value: string) => void;
  onPersistPayslip?: (payslip: PermanentPayslip) => void;
  currentUser: User | null;
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const canEdit = hasPermissions(currentUser, ["RUN_PAYROLL"]);

  const handleRunPayroll = () => {
    setIsLoading(true);
    const [year, month] = selectedDate.split("-").map(Number);
    setTimeout(() => {
      onRunPayroll(month, year);
      setIsLoading(false);
    }, 1000);
  };

  const handleFieldChange = (
    payslipId: string,
    field: "bonus" | "deductions" | "notes",
    value: string | number
  ) => {
    setPayslips((prev) =>
      prev.map((p) => {
        if (p.payslipId === payslipId) {
          const updatedPayslip = { ...p, [field]: value };
          if (field === "bonus" || field === "deductions") {
            updatedPayslip.finalSalary =
              updatedPayslip.baseSalary +
              (Number(updatedPayslip.bonus) || 0) -
              (Number(updatedPayslip.deductions) || 0);
          }
          onPersistPayslip?.({
            ...updatedPayslip,
            bonus: Number(updatedPayslip.bonus) || 0,
            deductions: Number(updatedPayslip.deductions) || 0,
          });
          return updatedPayslip;
        }
        return p;
      })
    );
  };

  const handleStatusChange = (
    payslipId: string,
    status: "Đã thanh toán" | "Chưa thanh toán"
  ) => {
    setPayslips((prev) =>
      prev.map((p) => {
        if (p.payslipId !== payslipId) return p;
        const updated = { ...p, status };
        onPersistPayslip?.(updated);
        return updated;
      })
    );
  };

  return (
    <Section title="Bảng lương NV cơ hữu" icon={BadgeDollarSign}>
      {canEdit && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6 p-4 bg-white rounded-xl border border-gray-200">
          <div className="flex items-center gap-3">
            <label className="font-medium text-gray-700">Chọn tháng:</label>
            <input
              type="month"
              value={selectedDate}
              onChange={(e) => onSelectedDateChange(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <button
            onClick={handleRunPayroll}
            disabled={isLoading}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:bg-gray-400 disabled:cursor-wait"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Calculator size={16} />
            )}
            {isLoading
              ? "Đang tính lương..."
              : `Tính lương tháng ${selectedDate.split("-")[1]}`}
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
            <tr>
              <th className="px-4 py-3">Nhân sự</th>
              <th className="px-4 py-3 text-right">Lương cơ bản</th>
              <th className="px-4 py-3 text-right">Thưởng / Phụ cấp</th>
              <th className="px-4 py-3 text-right">Khấu trừ</th>
              <th className="px-4 py-3 text-right">Thực lãnh</th>
              <th className="px-4 py-3">Ghi chú</th>
              <th className="px-4 py-3 text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {payslips.length > 0 ? (
              payslips.map((p) => (
                <tr
                  key={p.payslipId}
                  className="bg-white border-b hover:bg-gray-50 align-top"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">
                      {p.employeeName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {Array.isArray(p.employeeRole) ? p.employeeRole.join(', ') : p.employeeRole}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {formatCurrency(p.baseSalary)}
                  </td>
                  <td className="px-4 py-3 text-right w-40">
                    <input
                      type="number"
                      value={p.bonus}
                      onChange={(e) =>
                        handleFieldChange(p.payslipId, "bonus", e.target.value)
                      }
                      className="w-full p-1 border border-gray-200 rounded-md text-right font-mono disabled:bg-gray-100 disabled:cursor-not-allowed"
                      disabled={!canEdit}
                    />
                  </td>
                  <td className="px-4 py-3 text-right w-40">
                    <input
                      type="number"
                      value={p.deductions}
                      onChange={(e) =>
                        handleFieldChange(
                          p.payslipId,
                          "deductions",
                          e.target.value
                        )
                      }
                      className="w-full p-1 border border-gray-200 rounded-md text-right font-mono disabled:bg-gray-100 disabled:cursor-not-allowed"
                      disabled={!canEdit}
                    />
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-green-700 font-mono">
                    {formatCurrency(p.finalSalary)}
                  </td>
                  <td className="px-4 py-3 w-48">
                    <input
                      type="text"
                      value={p.notes || ""}
                      onChange={(e) =>
                        handleFieldChange(p.payslipId, "notes", e.target.value)
                      }
                      className="w-full p-1 border border-gray-200 rounded-md text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                      disabled={!canEdit}
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <select
                      value={p.status}
                      onChange={(e) =>
                        handleStatusChange(
                          p.payslipId,
                          e.target.value as any
                        )
                      }
                      className={`p-1.5 text-xs font-semibold rounded-md border-2 disabled:appearance-none disabled:cursor-not-allowed ${p.status === "Đã thanh toán"
                          ? "bg-green-100 text-green-800 border-green-200"
                          : "bg-yellow-100 text-yellow-800 border-yellow-200"
                        }`}
                      disabled={!canEdit}
                    >
                      <option>Chưa thanh toán</option>
                      <option>Đã thanh toán</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-500">
                  <p className="font-semibold text-lg">
                    Chưa có dữ liệu lương.
                  </p>
                  <p>{canEdit ? 'Vui lòng chọn tháng và nhấn "Tính lương" để bắt đầu.' : 'Phòng tài chính chưa cập nhật dữ liệu lương cho tháng này.'}</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Section>
  );
};
