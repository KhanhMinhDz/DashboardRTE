import { User, Course, Student, WaitingListEntry, ClassInfo, ClassForAttendance, AttendanceRecord, StaffAttendanceRecord, Lead, LeaveRequest, Voucher, Invoice, Appointment, Campaign, JobPosting, Candidate } from './types';
import { format } from 'date-fns';

// This data is now managed in Firestore. This file remains for type exports but contains no mock data.

export const coursesData: Course[] = [
    // KHOÁ KIDS
    { id: 'PST', name: 'PRE STARTERS', target: '4 - 6 tuổi', level: 'Pre-A1 Starters', category: 'Tiếng Anh Trẻ Em', tuitionFee: 3500000, sessions: 24 },
    { id: 'KST', name: 'KIDS STARTERS', target: '6 - 8 tuổi', level: 'A1 Starters', category: 'Tiếng Anh Trẻ Em', tuitionFee: 3800000, sessions: 24 },
    { id: 'KMO', name: 'KIDS MOVERS', target: '8 - 10 tuổi', level: 'A1 Movers', category: 'Tiếng Anh Trẻ Em', tuitionFee: 4200000, sessions: 28 },
    { id: 'KFL', name: 'KIDS FLYERS', target: '10 - 12 tuổi', level: 'A2 Flyers', category: 'Tiếng Anh Trẻ Em', tuitionFee: 4500000, sessions: 28 },
    // KHOÁ GIAO TIẾP
    { id: 'RSC', name: 'RTE START COMMUNICATION', target: 'Người lớn mất gốc, học lại từ đầu', level: 'Beginner', category: 'Tiếng Anh Giao Tiếp', tuitionFee: 3000000, sessions: 20 },
    { id: 'RBC', name: 'RTE BOOST COMMUNICATION', target: 'Người có kiến thức cơ bản, cần cải thiện phản xạ', level: 'Intermediate', category: 'Tiếng Anh Giao Tiếp', tuitionFee: 3500000, sessions: 20 },
    { id: 'RHC', name: 'RTE HERO COMMUNICATION', target: 'Người muốn nâng cao kỹ năng giao tiếp chuyên nghiệp', level: 'Advanced', category: 'Tiếng Anh Giao Tiếp', tuitionFee: 4000000, sessions: 20 },
    // CÁC KHOÁ KỸ NĂNG - LUYỆN THI
    { id: '4SF', name: '4-SKILL FOUNDATION', target: 'Thiếu niên 12-15 tuổi hoặc người mới bắt đầu', level: 'A2-B1', category: 'Kỹ năng - Luyện thi', tuitionFee: 4800000, sessions: 30 },
    { id: 'RSR', name: 'RTE SOUND RIGHT', target: 'Học viên gặp khó khăn về phát âm', level: 'All levels', category: 'Kỹ năng - Luyện thi', tuitionFee: 2500000, sessions: 12 },
    { id: 'BCM', name: 'BUSINESS COMMUNICATION', target: 'Doanh nghiệp, người đi làm', level: 'Intermediate-Advanced', category: 'Kỹ năng - Luyện thi', tuitionFee: 5500000, sessions: 25 },
    { id: 'VSTEP', name: 'VSTEP B1', target: 'Luyện thi VSTEP B1', level: 'B1', category: 'Kỹ năng - Luyện thi', tuitionFee: 4500000, sessions: 24 },
    { id: 'TOEIC', name: 'TOEIC 500+', target: 'Luyện thi TOEIC mục tiêu 500+', level: 'B1', category: 'Kỹ năng - Luyện thi', tuitionFee: 4000000, sessions: 24 },
    { id: 'IELTS-F', name: 'IELTS - FOUNDATION', target: 'Luyện thi IELTS - Nền tảng', level: 'IELTS 3.5-4.5', category: 'Kỹ năng - Luyện thi', tuitionFee: 6000000, sessions: 32 },
];

export const initialStudents: Student[] = [];

export const initialWaitingList: WaitingListEntry[] = [];

export const initialClasses: ClassInfo[] = [];

export const initialAttendanceClasses: ClassForAttendance[] = [];

export const initialAttendanceHistory: AttendanceRecord[] = [];

export const initialStaffAttendanceRecords: StaffAttendanceRecord[] = [];

export const initialLeads: Lead[] = [];

export const initialLeaveRequests: LeaveRequest[] = [];

export const initialVouchers: Voucher[] = [
    { id: 'V001', code: 'SUMMER2024', discountType: 'PERCENTAGE', discountValue: 15, startDate: '2024-06-01', endDate: '2024-08-31', usageLimit: 100, usageCount: 45, status: 'ACTIVE' },
    { id: 'V002', code: 'WELCOME500K', discountType: 'FIXED_AMOUNT', discountValue: 500000, startDate: '2024-01-01', endDate: '2024-12-31', usageLimit: 200, usageCount: 150, status: 'ACTIVE' },
    { id: 'V003', code: 'TET2024', discountType: 'PERCENTAGE', discountValue: 20, startDate: '2024-01-20', endDate: '2024-02-10', usageLimit: 50, usageCount: 50, status: 'UNAVAILABLE' },
    { id: 'V004', code: 'BLACKFRIDAY', discountType: 'PERCENTAGE', discountValue: 50, startDate: '2023-11-24', endDate: '2023-11-24', usageLimit: 100, usageCount: 98, status: 'EXPIRED' },
];

export const initialCampaigns: Campaign[] = [
    {
        id: 'CAMP001',
        name: 'Chào hè Sôi động 2024',
        description: 'Chiến dịch khuyến mãi cho các khóa học hè, giảm 15% học phí.',
        startDate: '2024-06-01',
        endDate: '2024-08-31',
        status: 'Completed',
        targetLeads: 150,
        linkedVoucherCodes: ['SUMMER2024']
    },
    {
        id: 'CAMP002',
        name: 'Back to School 2024',
        description: 'Chiến dịch chào mừng năm học mới, tặng voucher 500k cho học viên mới.',
        startDate: '2024-09-01',
        endDate: '2024-09-30',
        status: 'Active',
        targetLeads: 200,
        linkedVoucherCodes: ['WELCOME500K']
    },
     {
        id: 'CAMP003',
        name: 'Giáng sinh An lành',
        description: 'Chương trình ưu đãi đặc biệt mùa Giáng sinh.',
        startDate: '2024-12-01',
        endDate: '2024-12-25',
        status: 'Planning',
        targetLeads: 100,
        linkedVoucherCodes: []
    }
];

export const initialInvoices: Invoice[] = [];

export const mockAppointments: Appointment[] = [
    { id: 'app1', leadId: 'L1722880000000', leadName: 'Nguyễn Văn An', assignedTo: 'Trần Thị B', appointmentDate: format(new Date(new Date().setDate(new Date().getDate() + 1)), 'yyyy-MM-dd'), appointmentTime: '10:00', type: 'call', status: 'scheduled' },
    { id: 'app2', leadId: 'L1722880000001', leadName: 'Trần Thị C', assignedTo: 'Trần Thị B', appointmentDate: format(new Date(new Date().setDate(new Date().getDate() + 2)), 'yyyy-MM-dd'), appointmentTime: '14:30', type: 'meeting', status: 'scheduled' },
    { id: 'app3', leadId: 'L1722880000002', leadName: 'Lê Văn D', assignedTo: 'Nguyễn Văn A', appointmentDate: format(new Date(), 'yyyy-MM-dd'), appointmentTime: '09:00', type: 'call', status: 'completed' },
];

export const initialJobPostings: JobPosting[] = [
    { id: 'JOB001', title: 'Giáo viên Tiếng Anh (Part-time)', description: '...', requirements: '...', status: 'Đang tuyển', datePosted: '2024-08-01' },
    { id: 'JOB002', title: 'Nhân viên Tư vấn Tuyển sinh', description: '...', requirements: '...', status: 'Đang tuyển', datePosted: '2024-08-05' },
    { id: 'JOB003', title: 'Trưởng phòng Marketing', description: '...', requirements: '...', status: 'Đã đóng', datePosted: '2024-07-15' },
];

export const initialCandidates: Candidate[] = [
    // Candidates for JOB001
    { id: 'CAN001', name: 'Nguyễn Thùy Linh', email: 'linh.nguyen@email.com', phone: '0901112222', cvUrl: '#', jobId: 'JOB001', status: 'Phỏng vấn V1', applicationDate: '2024-08-02', notes: 'Kinh nghiệm 2 năm, phù hợp dạy lớp Kids.' },
    { id: 'CAN002', name: 'Trần Văn Mạnh', email: 'manh.tran@email.com', phone: '0903334444', cvUrl: '#', jobId: 'JOB001', status: 'CV mới', applicationDate: '2024-08-03', notes: '' },
    { id: 'CAN003', name: 'Lê Thị Hoa', email: 'hoa.le@email.com', phone: '0905556666', cvUrl: '#', jobId: 'JOB001', status: 'Sàng lọc', applicationDate: '2024-08-04', notes: 'CV tốt, cần liên hệ sớm.' },
    { id: 'CAN004', name: 'Phạm Minh Đức', email: 'duc.pham@email.com', phone: '0907778888', cvUrl: '#', jobId: 'JOB001', status: 'Từ chối', applicationDate: '2024-08-02', notes: 'Không có kinh nghiệm sư phạm.' },
    // Candidates for JOB002
    { id: 'CAN005', name: 'Vũ Thị Anh', email: 'anh.vu@email.com', phone: '0909990000', cvUrl: '#', jobId: 'JOB002', status: 'Offer', applicationDate: '2024-08-06', notes: 'Ứng viên tiềm năng, deal lương.' },
    { id: 'CAN006', name: 'Hoàng Văn Nam', email: 'nam.hoang@email.com', phone: '0901234567', cvUrl: '#', jobId: 'JOB002', status: 'Phỏng vấn V2', applicationDate: '2024-08-07', notes: 'Cần phỏng vấn thêm với CEO.' },
];
