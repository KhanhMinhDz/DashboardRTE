
import {
    LayoutDashboard,
    ChartBar,
    Users,
    Clock,
    ClipboardCheck,
    UserPlus,
    Layers,
    GraduationCap,
    CheckSquare,
    ClipboardList,
    BookOpen,
    Presentation,
    Megaphone,
    PhoneCall,
    Ticket,
    DollarSign,
    Receipt,
    Wallet,
    FileText,
    BadgeDollarSign,
    Landmark,
    Settings,
    Shield,
    UserSquare,
    BarChart3,
    Contact,
    PieChart,
    Target,
    Award,
    Sparkles
} from "lucide-react";
import { Role, Permission, NavSection } from './types';


// QUAN TRỌNG: Đây là các quyền cơ bản được gán cho VAI TRÒ.
// Các quyền quản lý cấp cao hơn (như EDIT_*, DELETE_*, APPROVE_*) sẽ được gán cho từng cá nhân
// bởi CEO trong trang RBAC, chứ không gán mặc định ở đây (trừ vai trò CEO).
export const rolePermissions: Record<Role, Permission[]> = {
  CEO: ["VIEW_DASHBOARD", "CONFIG_SYSTEM", "MANAGE_RBAC", "VIEW_REPORTS_ALL", "VIEW_HR", "EDIT_HR", "DELETE_EMPLOYEE", "APPROVE_LEAVE", "VIEW_ATTENDANCE", "EDIT_ATTENDANCE", "VIEW_PAYROLL", "RUN_PAYROLL", "VIEW_ACADEMICS", "VIEW_ALL_COURSES", "EDIT_CLASS", "TAKE_ATTENDANCE", "VIEW_TEACHING_LOGS", "VIEW_QA", "VIEW_CRM", "EDIT_CRM", "VIEW_MARKETING", "MANAGE_VOUCHERS", "MANAGE_CAMPAIGNS", "ISSUE_INVOICES", "MANAGE_EXPENSES", "VIEW_FIN_REPORTS", "VIEW_SELF_PAYSLIP", "MANAGE_FRONT_DESK", "MANAGE_STUDENTS", "EVALUATE_KPIS", "MANAGE_HR_DEPT", "MANAGE_ACADEMIC_DEPT", "MANAGE_ADMISSIONS_DEPT", "MANAGE_MARKETING_DEPT", "MANAGE_FINANCE_DEPT", "MANAGE_ALL_STAFF"],
  // Trưởng phòng sẽ được gán thêm quyền quản lý phòng ban của mình
  HR: ["VIEW_DASHBOARD", "VIEW_HR", "VIEW_ATTENDANCE", "VIEW_PAYROLL"],
  ACADEMIC: ["VIEW_DASHBOARD", "VIEW_ACADEMICS", "VIEW_TEACHING_LOGS", "TAKE_ATTENDANCE", "MANAGE_STUDENTS", "VIEW_ALL_COURSES"],
  ADMISSIONS: ["VIEW_DASHBOARD", "VIEW_CRM", "MANAGE_STUDENTS"],
  FINANCE: ["VIEW_DASHBOARD", "VIEW_PAYROLL", "VIEW_FIN_REPORTS", "MANAGE_EXPENSES"],
  MARKETING: ["VIEW_DASHBOARD", "VIEW_MARKETING", "MANAGE_VOUCHERS", "MANAGE_CAMPAIGNS"],
  TEACHER: ["VIEW_DASHBOARD", "TAKE_ATTENDANCE", "VIEW_TEACHING_LOGS", "VIEW_ACADEMICS", "VIEW_SELF_PAYSLIP"],
  TA: ["VIEW_DASHBOARD", "TAKE_ATTENDANCE", "VIEW_TEACHING_LOGS", "VIEW_ACADEMICS"],
  RECEPTIONIST: ["VIEW_DASHBOARD", "MANAGE_FRONT_DESK", "MANAGE_STUDENTS"],
};

export const allPermissions: { id: Permission, description: string, category: string }[] = [
    // General
    { id: 'VIEW_DASHBOARD', description: 'Xem trang tổng quan cá nhân', category: 'Chung' },
    { id: 'VIEW_SELF_PAYSLIP', description: 'Xem phiếu lương của bản thân', category: 'Chung' },
    
    // Admin
    { id: 'CONFIG_SYSTEM', description: 'Cấu hình hệ thống chung', category: 'Quản trị' },
    { id: 'MANAGE_RBAC', description: 'Quản lý tài khoản và phân quyền', category: 'Quản trị' },
    { id: 'VIEW_REPORTS_ALL', description: 'Xem báo cáo hợp nhất toàn trung tâm', category: 'Quản trị' },
    { id: 'MANAGE_ALL_STAFF', description: 'Quản lý toàn bộ nhân viên các phòng ban', category: 'Quản trị' },

    // HR
    { id: 'VIEW_HR', description: 'Xem thông tin và báo cáo nhân sự', category: 'Nhân sự' },
    { id: 'EDIT_HR', description: 'Thêm/Sửa hồ sơ nhân sự', category: 'Nhân sự' },
    { id: 'DELETE_EMPLOYEE', description: 'Xóa hồ sơ nhân sự', category: 'Nhân sự' },
    { id: 'APPROVE_LEAVE', description: 'Duyệt/Từ chối đơn nghỉ phép', category: 'Nhân sự' },
    { id: 'VIEW_ATTENDANCE', description: 'Xem dữ liệu chấm công GV/TA', category: 'Nhân sự' },
    { id: 'EDIT_ATTENDANCE', description: 'Chỉnh sửa dữ liệu chấm công', category: 'Nhân sự' },
    { id: 'EVALUATE_KPIS', description: 'Đánh giá và chấm điểm KPIs', category: 'Nhân sự' },
    { id: 'MANAGE_HR_DEPT', description: 'Quản lý phòng nhân sự', category: 'Nhân sự' },

    // Academics
    { id: 'VIEW_ACADEMICS', description: 'Xem các thông tin chung của phòng học vụ', category: 'Học vụ' },
    { id: 'VIEW_ALL_COURSES', description: 'Xem toàn bộ khóa học và chương trình', category: 'Học vụ' },
    { id: 'EDIT_CLASS', description: 'Tạo/Sửa lớp học và thời khóa biểu', category: 'Học vụ' },
    { id: 'MANAGE_STUDENTS', description: 'Quản lý hồ sơ học viên', category: 'Học vụ' },
    { id: 'TAKE_ATTENDANCE', description: 'Thực hiện điểm danh lớp học', category: 'Học vụ' },
    { id: 'VIEW_TEACHING_LOGS', description: 'Xem nhật ký giảng dạy', category: 'Học vụ' },
    { id: 'VIEW_QA', description: 'Xem và thực hiện đánh giá chất lượng (QA)', category: 'Học vụ' },
    { id: 'MANAGE_ACADEMIC_DEPT', description: 'Quản lý phòng học vụ', category: 'Học vụ' },

    // Admissions
    { id: 'VIEW_CRM', description: 'Xem dữ liệu CRM và leads', category: 'Tuyển sinh' },
    { id: 'EDIT_CRM', description: 'Thêm/Sửa leads và các hoạt động tư vấn', category: 'Tuyển sinh' },
    { id: 'MANAGE_ADMISSIONS_DEPT', description: 'Quản lý phòng tuyển sinh', category: 'Tuyển sinh' },

    // Marketing
    { id: 'VIEW_MARKETING', description: 'Xem báo cáo phòng Marketing', category: 'Marketing' },
    { id: 'MANAGE_VOUCHERS', description: 'Quản lý ưu đãi, voucher', category: 'Marketing' },
    { id: 'MANAGE_CAMPAIGNS', description: 'Quản lý các chiến dịch marketing', category: 'Marketing' },
    { id: 'MANAGE_MARKETING_DEPT', description: 'Quản lý phòng Marketing', category: 'Marketing' },

    // Finance
    { id: 'VIEW_PAYROLL', description: 'Xem các bảng lương', category: 'Tài chính' },
    { id: 'RUN_PAYROLL', description: 'Chạy/Tính toán bảng lương hàng tháng', category: 'Tài chính' },
    { id: 'ISSUE_INVOICES', description: 'Tạo và quản lý hóa đơn thu phí', category: 'Tài chính' },
    { id: 'MANAGE_EXPENSES', description: 'Quản lý các khoản chi phí vận hành', category: 'Tài chính' },
    { id: 'VIEW_FIN_REPORTS', description: 'Xem các báo cáo tài chính', category: 'Tài chính' },
    { id: 'MANAGE_FINANCE_DEPT', description: 'Quản lý phòng tài chính', category: 'Tài chính' },
    
    // Reception
    { id: 'MANAGE_FRONT_DESK', description: 'Xử lý các tác vụ tại quầy lễ tân', category: 'Lễ tân' },
];

export const departmentManagement: Partial<Record<Permission, Role[]>> = {
    MANAGE_HR_DEPT: ['HR'],
    MANAGE_ACADEMIC_DEPT: ['ACADEMIC', 'TEACHER', 'TA'],
    MANAGE_ADMISSIONS_DEPT: ['ADMISSIONS', 'RECEPTIONIST'],
    MANAGE_FINANCE_DEPT: ['FINANCE'],
    MANAGE_MARKETING_DEPT: ['MARKETING'],
    MANAGE_ALL_STAFF: ['HR', 'ACADEMIC', 'ADMISSIONS', 'FINANCE', 'MARKETING', 'TEACHER', 'TA', 'RECEPTIONIST'],
};


export const sections: NavSection[] = [
  // Chung
  {
    title: "Trang của tôi",
    key: "general",
    roles: ["CEO", "HR", "ACADEMIC", "ADMISSIONS", "FINANCE", "MARKETING", "TEACHER", "TA", "RECEPTIONIST"],
    items: [
      { label: "Trang của tôi", href: "/my-dashboard", icon: UserSquare, permissions: ["VIEW_DASHBOARD"] },
    ],
  },
  // Quản Trị (CEO)
  {
    title: "Quản Trị",
    key: "admin",
    roles: ["CEO"],
    items: [
      { label: "Tổng quan", href: "/overview", icon: LayoutDashboard, permissions: ["VIEW_DASHBOARD"] },
      { label: "Báo cáo hợp nhất", href: "/admin/reports", icon: ChartBar, permissions: ["VIEW_REPORTS_ALL"] },
      { label: "Đánh giá KPIs", href: "/admin/kpi-evaluation", icon: Award, permissions: ["EVALUATE_KPIS"]},
    ],
  },
  // Nhân sự (HR)
  {
    title: "Nhân sự",
    key: "hr",
    roles: ["CEO", "HR"],
    items: [
      { label: "Tổng quan HR", href: "/hr/overview", icon: Users, permissions: ["VIEW_HR"] },
      { label: "Hồ sơ nhân sự", href: "/hr/employees", icon: Contact, permissions: ["VIEW_HR"] },
      { label: "Chấm công GV/TA", href: "/hr/attendance", icon: Clock, permissions: ["VIEW_ATTENDANCE"] },
      { label: "Đơn nghỉ & duyệt", href: "/hr/leaves", icon: ClipboardCheck, permissions: ["APPROVE_LEAVE"] },
      { label: "Tuyển dụng", href: "/hr/recruitment", icon: UserPlus, permissions: ["EDIT_HR"] },
    ],
  },
  // Học vụ (Academic)
  {
    title: "Học vụ",
    key: "academic",
    roles: ["CEO", "ACADEMIC", "TEACHER", "TA"],
    items: [
      { label: "Tổng quan học vụ", href: "/academic/overview", icon: GraduationCap, permissions: ["VIEW_ACADEMICS"]},
      { label: "Khóa Học", href: "/academic/courses", icon: Layers, permissions: ["VIEW_ALL_COURSES"] },
      { label: "Lớp & TKB", href: "/academic/classes", icon: Users, permissions: ["VIEW_ACADEMICS"] },
      { label: "Quản lý Học viên", href: "/academic/students", icon: Contact, permissions: ["MANAGE_STUDENTS"]},
      { label: "Điểm danh", href: "/academic/attendance", icon: CheckSquare, permissions: ["TAKE_ATTENDANCE"] },
      { label: "Báo cáo chuyên cần", href: "/academic/attendance-report", icon: ChartBar, permissions: ["VIEW_ACADEMICS"] },
      { label: "Nhật ký giảng dạy", href: "/academic/teaching-logs", icon: ClipboardList, permissions: ["VIEW_TEACHING_LOGS"] },
      { label: "Giáo án & Tài nguyên", href: "/academic/resources", icon: BookOpen, permissions: ["VIEW_ACADEMICS"] },
      { label: "QA lớp học", href: "/academic/qa", icon: Presentation, permissions: ["VIEW_QA"] },
    ],
  },
  // Tuyển sinh (Admissions/CSKH)
  {
    title: "Tuyển sinh",
    key: "admissions",
    roles: ["CEO", "ADMISSIONS"],
    items: [
      { label: "Tổng quan Tuyển sinh", href: "/admissions/overview", icon: Megaphone, permissions: ["VIEW_CRM"] },
      { label: "Thêm Học viên", href: "/admissions/students", icon: Contact, permissions: ["MANAGE_STUDENTS"]},
      { label: "CRM Leads", href: "/admissions/leads", icon: Megaphone, permissions: ["VIEW_CRM"] },
      { label: "Lịch hẹn & gọi", href: "/admissions/schedule", icon: PhoneCall, permissions: ["EDIT_CRM"] },
    ],
  },
   // Marketing
  {
    title: "Marketing",
    key: "marketing",
    roles: ["CEO", "MARKETING"],
    items: [
      { label: "Tổng quan Marketing", href: "/marketing/overview", icon: Sparkles, permissions: ["VIEW_MARKETING"] },
      { label: "Ưu đãi & Voucher", href: "/marketing/offers", icon: Ticket, permissions: ["MANAGE_VOUCHERS"] },
      { label: "Chiến dịch", href: "/marketing/campaigns", icon: Megaphone, permissions: ["MANAGE_CAMPAIGNS"] },
    ],
  },
  // Tài chính (Finance)
  {
    title: "Tài chính",
    key: "finance",
    roles: ["CEO", "FINANCE", "HR"],
    items: [
      { label: "Tổng quan tài chính", href: "/finance/overview", icon: DollarSign, permissions: ["VIEW_FIN_REPORTS"] },
      { label: "Hóa đơn & Thu phí", href: "/finance/invoices", icon: Receipt, permissions: ["ISSUE_INVOICES"] },
      { label: "Bảng lương GV/TA", href: "/finance/payroll-hourly", icon: FileText, permissions: ["VIEW_PAYROLL"] },
      { label: "Bảng lương NV cơ hữu", href: "/finance/payroll-permanent", icon: BadgeDollarSign, permissions: ["RUN_PAYROLL"] },
      { label: "Chi phí vận hành", href: "/finance/expenses", icon: Landmark, permissions: ["MANAGE_EXPENSES"] },
    ],
  },
   // Thiết Lập
  {
    title: "Thiết Lập",
    key: "settings",
    roles: ["CEO"],
    items: [
      { 
        label: "Thiết lập KPIs", 
        href: "/settings/kpis", 
        icon: Target, 
        permissions: ["CONFIG_SYSTEM"],
        children: [
          { label: "Tài chính", href: "/settings/kpi/finance", icon: DollarSign },
          { label: "Marketing", href: "/settings/kpi/marketing", icon: Ticket },
          { label: "Tuyển sinh", href: "/settings/kpi/admissions", icon: Users },
          { label: "Học vụ", href: "/settings/kpi/academic", icon: GraduationCap },
          { label: "Nhân sự", href: "/settings/kpi/hr", icon: Contact },
        ]
      },
      { label: "Tài khoản & Phân quyền", href: "/settings/rbac", icon: Shield, permissions: ["MANAGE_RBAC"] },
    ],
  },
];
