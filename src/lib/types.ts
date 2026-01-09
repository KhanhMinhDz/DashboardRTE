

// ------------------
// CÁC ĐỊNH NGHĨA VAI TRÒ & QUYỀN HẠN (RBAC)
// ------------------
export type Role =
  | "CEO"
  | "HR"
  | "ACADEMIC"
  | "ADMISSIONS"
  | "FINANCE"
  | "MARKETING"
  | "TEACHER"
  | "TA"
  | "RECEPTIONIST";

export type Permission =
  | "VIEW_DASHBOARD"        // Xem trang tổng quan chung
  | "CONFIG_SYSTEM"         // Cấu hình các thiết lập hệ thống
  | "MANAGE_RBAC"           // Quản lý vai trò và phân quyền người dùng
  | "VIEW_REPORTS_ALL"      // Xem các báo cáo hợp nhất toàn trung tâm
  | "VIEW_HR"               // Xem thông tin nhân sự và báo cáo HR
  | "EDIT_HR"               // Thêm, sửa hồ sơ nhân sự
  | "DELETE_EMPLOYEE"       // Xóa hồ sơ nhân sự
  | "APPROVE_LEAVE"         // Duyệt đơn nghỉ phép
  | "VIEW_ATTENDANCE"       // Xem dữ liệu chấm công của GV/TA
  | "EDIT_ATTENDANCE"       // Chỉnh sửa dữ liệu chấm công
  | "EVALUATE_KPIS"        // Đánh giá và chấm điểm KPIs
  | "VIEW_PAYROLL"          // Xem các bảng lương
  | "RUN_PAYROLL"           // Chạy (tính toán) bảng lương hàng tháng
  | "VIEW_ACADEMICS"        // Xem các thông tin chung của phòng học vụ
  | "VIEW_ALL_COURSES"      // Xem toàn bộ khóa học, chương trình đào tạo
  | "EDIT_CLASS"            // Tạo và sửa thông tin lớp học, TKB
  | "MANAGE_STUDENTS"       // Quản lý hồ sơ học viên (Thêm/Sửa/Xóa)
  | "TAKE_ATTENDANCE"       // Thực hiện điểm danh lớp học
  | "VIEW_TEACHING_LOGS"    // Xem nhật ký và tổng hợp giờ dạy
  | "VIEW_QA"               // Xem và thực hiện đánh giá chất lượng (QA)
  | "VIEW_CRM"              // Xem dữ liệu CRM và leads
  | "EDIT_CRM"              // Thêm, sửa leads và các hoạt động tư vấn
  | "VIEW_MARKETING"        // Xem các thông tin và báo cáo của phòng Marketing
  | "MANAGE_VOUCHERS"       // Quản lý các voucher, ưu đãi
  | "MANAGE_CAMPAIGNS"      // Quản lý các chiến dịch marketing
  | "ISSUE_INVOICES"        // Tạo và quản lý hóa đơn thu phí
  | "MANAGE_EXPENSES"       // Quản lý các khoản chi phí vận hành
  | "VIEW_FIN_REPORTS"      // Xem các báo cáo tài chính
  | "VIEW_SELF_PAYSLIP"     // Xem phiếu lương của bản thân
  | "MANAGE_FRONT_DESK"     // Xử lý các tác vụ tại quầy lễ tân
  | "MANAGE_HR_DEPT"        // Quyền quản lý phòng nhân sự
  | "MANAGE_ACADEMIC_DEPT"  // Quyền quản lý phòng học vụ
  | "MANAGE_ADMISSIONS_DEPT"// Quyền quản lý phòng tuyển sinh
  | "MANAGE_FINANCE_DEPT"   // Quyền quản lý phòng tài chính
  | "MANAGE_MARKETING_DEPT" // Quyền quản lý phòng Marketing
  | "MANAGE_ALL_STAFF";     // Quyền quản lý toàn bộ nhân viên


export type KpiStatus = 'Chưa bắt đầu' | 'Đang tiến hành' | 'Hoàn thành' | 'Quá hạn';

export type IndividualKpi = {
  id: string; // e.g., KPI-1722880000000
  title: string; // e.g., "Chốt hợp đồng mới"
  targetValue: number;
  actualValue: number;
  unit: string; // e.g., "hợp đồng", "%", "VNĐ"
  deadline: string; // YYYY-MM-DD
  status: KpiStatus;
  managerComment?: string;
};


// The `id` property on a User object from `useDoc` or `useCollection` will be the Firebase Auth UID (document ID).
// The `employeeId` is the custom, human-readable ID (e.g., 'RTE001').
export type User = {
  id: string; // This is the Auth UID / Document ID, added by the hooks.
  employeeId: string; // This is the custom 'RTE###' ID.
  name: string;
  role: Role[];
  position: string; // Chức danh cụ thể
  email: string;
  phone: string;
  startDate: string; // YYYY-MM-DD
  status: 'ACTIVE' | 'INACTIVE';
  dob: string; // YYYY-MM-DD
  gender: 'Nam' | 'Nữ' | 'Khác';
  bankAccountNumber: string;
  bankName: string;
  profilePictureUrl: string;
  profileFileUrl: string; // Link file hồ sơ scan
  hourlyRate?: number; // Mức lương theo giờ
  baseSalary?: number; // Mức lương cứng
  permissions: Permission[]; // Quyền hạn bổ sung ngoài vai trò
  individualKpis?: IndividualKpi[];
};

// Cấu trúc dữ liệu cho bảng lương
export type HourlyPayslip = {
    payslipId: string;
    employeeId: string; // This is the Auth UID
    employeeName: string;
    employeeRole: Role[];
    month: number;
    year: number;
    teachingSessions: number;
    teachingHours: number;
    hourlyRate: number;
    totalPay: number;
    status: 'Chưa thanh toán' | 'Đã thanh toán';
};

export type PermanentPayslip = {
    payslipId: string;
    employeeId: string; // This is the Auth UID
    employeeName: string;
    employeeRole: Role[];
    month: number;
    year: number;
    baseSalary: number;
    bonus: number;
    deductions: number;
    finalSalary: number;
    status: 'Chưa thanh toán' | 'Đã thanh toán';
    notes?: string;
};

// Cấu trúc dữ liệu cho đơn nghỉ phép
export type LeaveRequest = {
  id: string;
  employeeId: string; // This is the Auth UID
  employeeName: string;
  employeeRole: Role[];
  leaveType: 'Nghỉ phép năm' | 'Nghỉ ốm' | 'Nghỉ không lương' | 'Chế độ';
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  status: 'Chờ duyệt' | 'Đã duyệt' | 'Bị từ chối';
  requestedDate: string; // YYYY-MM-DD
  affectedClassCodes?: string[];
  suggestedSubstituteId?: string; // Auth UID of suggested teacher
  approvedSubstituteId?: string; // Auth UID of approved teacher
};

// ------------------
// CẤU TRÚC THANH ĐIỀU HƯỚNG (SIDEBAR)
// ------------------
export type NavItem = {
  label: string;
  href: string;
  icon?: React.ElementType;
  roles?: Role[];
  permissions?: Permission[];
  children?: NavItem[];
};

export type NavSection = {
  title: string;
  key: string; // Add a unique key for each section
  roles?: Role[];
  items: NavItem[];
};


// ---------------------------------
// COMPONENT: TRANG QUẢN LÝ KHÓA HỌC
// ---------------------------------
export type Course = {
  id: string; // Mã viết tắt
  name: string;
  target: string;
  level?: string;
  category: string;
  tuitionFee: number;
  sessions: number;
};


// ---------------------------------
// COMPONENT LỚP & TKB (CÓ VIEW MỚI)
// ---------------------------------
export type Student = {
    id: string;
    name: string;
    dob: string;
    phone: string;
    profilePictureUrl: string;
    parentName: string;
    parentPhone: string;
};

export type WaitingListEntry = {
    studentId: string;
    courseId: string;
    registeredDate: string;
};

export type ClassInfo = {
    classCode: string;
    courseName: string;
    teacher: string;
    ta?: string;
    schedule: string;
    students: Student[];
    maxStudents: number;
    status: 'Sắp khai giảng' | 'Đang diễn ra' | 'Đã kết thúc';
    zaloGroupUrl?: string;
};


export type AttendanceStatus = 'Not Set' | 'Present' | 'Absent' | 'Late' | 'Excused';

export type StudentForAttendance = {
    id: string;
    name: string;
    profilePictureUrl: string;
    attendanceStatus: AttendanceStatus;
}
export type ClassForAttendance = {
    id: string;
    classCode: string;
    courseName: string;
    teacher: string;
    date: string;
    time: string;
    status: 'Pending' | 'Completed';
    students: StudentForAttendance[];
}

export type AttendanceRecord = {
    studentId: string;
    classCode: string;
    date: string;
    status: AttendanceStatus;
}


// ---------------------------------
// COMPONENT MỚI: CHẤM CÔNG GIÁO VIÊN & TRỢ GIẢNG
// ---------------------------------
export type StaffAttendanceRecord = {
  sessionId: string; // format: YYYY-MM-DD-CLASSCODE-PERSONID
  status: 'PRESENT' | 'ABSENT' | 'PENDING';
};

// ---------------------------------
// COMPONENT MỚI: TRANG CRM LEADS
// ---------------------------------
export type LeadContactLog = {
    date: string; // ISO date string
    agentName: string;
    note: string;
};

export type Lead = {
    id: string;
    name: string;
    phone: string;
    source: 'Facebook' | 'Website' | 'Walk-in' | 'Referral';
    assignedTo: string; // Employee name
    status: 'Mới' | 'Đã liên hệ' | 'Hẹn test' | 'Đã chốt' | 'Không tiềm năng';
    lastContacted: string; // ISO Date string
    contactLogs: LeadContactLog[];
    voucherCode?: string; // Mã voucher liên kết
    campaignId?: string; // ID của chiến dịch marketing liên quan
};

// ---------------------------------
// COMPONENT MỚI: LỊCH HẸN & GỌI TƯ VẤN
// ---------------------------------
export type Appointment = {
    id: string;
    leadId: string; // Can be a Lead ID or a custom ID for personal notes
    leadName: string; // Can be Lead's name or the note's content
    assignedTo: string;
    appointmentDate: string; // YYYY-MM-DD
    appointmentTime: string; // HH:mm
    type: 'call' | 'meeting' | 'note';
    status: 'scheduled' | 'completed' | 'canceled';
};


// ---------------------------------
// COMPONENT MỚI: QA LỚP HỌC
// ---------------------------------
export type QASessionReview = {
    reviewId: string; // e.g., `${classCode}-${YYYY-MM-DD}`
    classCode: string;
    sessionDate: string;
    reviewerId: string;
    reviewerName: string;
    teacherName: string;
    taName?: string;
    scores: {
        preparation: number;
        energy: number;
        engagement: number;
        pacing: number;
        useOfEnglish: number;
    };
    strengths: string;
    areasForImprovement: string;
    overallComments: string;
};

// ---------------------------------
// COMPONENT MỚI: ƯU ĐÃI & VOUCHER
// ---------------------------------
export type Voucher = {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  usageLimit: number;
  usageCount: number;
  status: 'ACTIVE' | 'EXPIRED' | 'UNAVAILABLE' | 'INACTIVE';
};


// ---------------------------------
// COMPONENT MỚI: CHIẾN DỊCH MARKETING
// ---------------------------------
export type Campaign = {
    id: string;
    name: string;
    description: string;
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
    status: 'Planning' | 'Active' | 'Completed' | 'Archived';
    targetLeads: number;
    linkedVoucherCodes: string[];
};

// ---------------------------------
// COMPONENT MỚI: HÓA ĐƠN & THU PHÍ
// ---------------------------------
export type Invoice = {
  id: string; // e.g. INV-2024-0001
  studentId: string;
  studentName: string;
  courseName: string;
  classCode: string;
  amount: number;
  status: 'Chưa thanh toán' | 'Đã thanh toán' | 'Quá hạn';
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  paymentMethod?: 'Tiền mặt' | 'Chuyển khoản' | 'Thẻ';
  notes?: string;
};

// ---------------------------------
// COMPONENT MỚI: THIẾT LẬP & ĐÁNH GIÁ KPIs
// ---------------------------------
export type KpiTargets = {
    finance: { revenueTarget: number, profitMarginTarget: number, paymentCollectionRateTarget: number },
    admissions: { conversionRateTarget: number, newEnrollmentsTarget: number, revenueFromNewStudentsTarget: number },
    academic: { attendanceRateTarget: number, avgClassSizeTarget: number, reEnrollmentRateTarget: number },
    hr: { newHiresTarget: number, turnoverRateTarget: number, trainingCompletionRateTarget: number },
    marketing: { newLeadsTarget: number, voucherUsageTarget: number, costPerLeadTarget: number },
};

export type KpiScore = {
    kpiKey: string; // e.g., 'revenue' or 'newLeads'
    target: number;
    actual: number;
    score: number; // e.g., 8/10
    comment: string;
}

export type KpiReport = {
    reportId: string; // e.g., 'FINANCE-2024-09'
    department: 'FINANCE' | 'ADMISSIONS' | 'ACADEMIC' | 'HR' | 'MARKETING';
    month: number;
    year: number;
    overallScore: number;
    scores: KpiScore[];
    managerComment: string;
};

// ---------------------------------
// COMPONENT MỚI: TUYỂN DỤNG
// ---------------------------------
export type JobPosting = {
    id: string;
    title: string;
    description: string;
    requirements: string;
    status: 'Đang tuyển' | 'Tạm dừng' | 'Đã đóng';
    datePosted: string; // YYYY-MM-DD
};

export type CandidateStatus = 'CV mới' | 'Sàng lọc' | 'Phỏng vấn V1' | 'Phỏng vấn V2' | 'Offer' | 'Đã tuyển' | 'Từ chối';

export type Candidate = {
    id: string;
    name: string;
    email: string;
    phone: string;
    cvUrl: string;
    jobId: string; // ID of the JobPosting they applied for
    status: CandidateStatus;
    applicationDate: string; // YYYY-MM-DD
    notes: string;
};
