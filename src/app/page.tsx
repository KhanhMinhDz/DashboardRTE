

'use client'
import React, { useState, useEffect, useMemo, useRef } from "react";
import {
    Bell, BookOpen, Calendar, ChartBar, CheckCircle2, DollarSign, GraduationCap, LayoutDashboard, School, Settings, Users, Wallet, KeyRound, LogIn, ChevronsLeft, ChevronsRight, LogOut, UserSquare, Receipt, BadgeDollarSign, FileText, Shield, Ticket, Contact, ClipboardList, Clock, Landmark, Target, Award, Sparkles, Megaphone, UserPlus
} from "lucide-react";
import { User, Role, Permission, NavSection, ClassInfo, Student, WaitingListEntry, Course, AttendanceRecord, StaffAttendanceRecord, HourlyPayslip, PermanentPayslip, Lead, LeaveRequest, AttendanceStatus, ClassForAttendance, StudentForAttendance, QASessionReview, Invoice, KpiTargets, IndividualKpi, Appointment, Voucher, Campaign, JobPosting, Candidate } from "@/lib/types";
import { rolePermissions, sections } from "@/lib/rbac-config";
import { hasPermissions, inAllowedRoles, filterSectionsForUser, ScheduleParser } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

import { Sidebar } from "@/components/dashboard/rte/sidebar";
import { LoginPage } from "@/components/dashboard/rte/login-page";
import { PersonalDashboardPage } from "@/components/dashboard/rte/personal-dashboard-page";
import { DummyPage } from "@/components/dashboard/rte/dummy-page";
import { HREmployeesPage, EmployeeDetailModal, EmployeeEditModal, EmployeeDeleteModal, EmployeeAddModal, IndividualKpiModal } from "@/components/dashboard/rte/hr-employees-page";
import { HROverviewPage } from "@/components/dashboard/rte/hr-overview-page";
import { CoursesPage } from "@/components/dashboard/rte/courses-page";
import { ClassesAndTimetablePage, ClassDetailModal, ClassEditModal, ClassTransferModal } from "@/components/dashboard/rte/classes-timetable-page";
import { RBACPage, CEOTransferModal, SuggestPermissionsModal } from "@/components/dashboard/rte/rbac-page";
import { AttendancePage, AttendanceReportPage } from "@/components/dashboard/rte/attendance-page";
import { TeacherAttendancePage } from "@/components/dashboard/rte/teacher-attendance-page";
import { TeachingLogsPage } from "@/components/dashboard/rte/teaching-logs-page";
import { LeaveRequestPage, LeaveRequestDetailModal, LeaveRequestFormModal } from "@/components/dashboard/rte/leave-requests-page";
import { CRMLeadsPage, LeadAddModal, LeadDetailModal, LeadConversionModal } from "@/components/dashboard/rte/crm-leads-page";
import { AdmissionsSchedulePage, AppointmentAddModal } from "@/components/dashboard/rte/admissions-schedule-page";
import { PermanentStaffPayrollPage, HourlyPayrollPage, PayslipDetailModal } from "@/components/dashboard/rte/payroll-page";
import { InvoicesPage, InvoiceDetailModal, ReminderModal } from "@/components/dashboard/rte/invoices-page";
import { CEOOverviewSection } from "@/components/dashboard/rte/ceo-overview-section";
import { AcademicResourcesPage } from "@/components/dashboard/rte/academic-resources-page";
import { StudentsPage, StudentAddModal } from "@/components/dashboard/rte/students-page";
import { AcademicStudentsPage, StudentEditModal, StudentDeleteModal } from "@/components/dashboard/rte/academic-students-page";
import { QAPage } from "@/components/dashboard/rte/qa-page";
import { OffersPage } from "@/components/dashboard/rte/offers-page";
import { MarketingCampaignsPage } from "@/components/dashboard/rte/marketing-campaigns-page";
import { ConsolidatedReportsPage } from "@/components/dashboard/rte/consolidated-reports-page";
import { FinancialOverviewPage } from "@/components/dashboard/rte/financial-overview-page";
import { RecruitmentPage, CandidateAddModal } from "@/components/dashboard/rte/recruitment-page";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection, errorEmitter, FirestorePermissionError, useAuth } from '@/firebase';
import { doc, collection, getDocs, setDoc, deleteDoc, getDoc, writeBatch, addDoc } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { AcademicOverviewPage } from "@/components/dashboard/rte/academic-overview-page";
import { AdmissionsOverviewPage } from "@/components/dashboard/rte/admissions-overview-page";
import { ExpensesPage, Expense } from "@/components/dashboard/rte/expenses-page";
import { KpiSettingsPage } from "@/components/dashboard/rte/kpi-settings-page";
import { KpiEvaluationPage } from "@/components/dashboard/rte/kpi-evaluation-page";
import { MarketingOverviewPage } from "@/components/dashboard/rte/marketing-overview-page";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";




function RTEDashboard({ loggedInUser, staffList, isStaffLoading }: { loggedInUser: User, staffList: User[] | null, isStaffLoading: boolean }) {
    const firestore = useFirestore();
    const { toast } = useToast();

    const getPeriodKey = (month: number, year: number) => {
        return `${year}-${String(month).padStart(2, '0')}`;
    };

    const parseStaffAttendanceSessionId = (sessionId: string) => {
        const parts = sessionId.split('-');
        if (parts.length < 5) return null;
        const year = Number(parts[0]);
        const month = Number(parts[1]);
        const day = Number(parts[2]);
        const employeeId = parts[parts.length - 1];
        const classCode = parts.slice(3, -1).join('-');

        if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
        if (!employeeId) return null;
        return { year, month, day, classCode, employeeId };
    };

    const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [modalState, setModalState] = useState<{ type: string | null, data: any | null }>({ type: null, data: null });

    const classesCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'classes');
    }, [firestore]);
    const { data: classes, isLoading: isClassesLoading } = useCollection<ClassInfo>(classesCollectionRef);

    const waitingListCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'waitingList');
    }, [firestore]);
    const { data: waitingList, isLoading: isWaitingListLoading } = useCollection<WaitingListEntry>(waitingListCollectionRef);
    const [attendanceClasses, setAttendanceClasses] = useState<ClassForAttendance[]>([]);
    const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([]);

    const attendanceRecordsCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'attendanceRecords');
    }, [firestore]);
    const { data: attendanceRecordsFromDb, isLoading: isAttendanceRecordsLoading } = useCollection<AttendanceRecord>(attendanceRecordsCollectionRef);

    const [staffAttendanceRecords, setStaffAttendanceRecords] = useState<StaffAttendanceRecord[]>([]);
    const [hourlyPayslips, setHourlyPayslips] = useState<HourlyPayslip[]>([]);
    const [permanentPayslips, setPermanentPayslips] = useState<PermanentPayslip[]>([]);
    const [hourlyPayrollSelectedDate, setHourlyPayrollSelectedDate] = useState(new Date().toISOString().slice(0, 7));
    const [permanentPayrollSelectedDate, setPermanentPayrollSelectedDate] = useState(new Date().toISOString().slice(0, 7));
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [qaReviews, setQAReviews] = useState<QASessionReview[]>([]);
    const [kpiTargets, setKpiTargets] = useState<KpiTargets>({
        finance: { revenueTarget: 200000000, profitMarginTarget: 30, paymentCollectionRateTarget: 95 },
        admissions: { conversionRateTarget: 25, newEnrollmentsTarget: 50, revenueFromNewStudentsTarget: 500000000 },
        academic: { attendanceRateTarget: 95, avgClassSizeTarget: 12, reEnrollmentRateTarget: 80 },
        hr: { newHiresTarget: 5, turnoverRateTarget: 5, trainingCompletionRateTarget: 90 },
        marketing: { newLeadsTarget: 150, voucherUsageTarget: 200, costPerLeadTarget: 200000 },
    });

    const coursesCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'courses');
    }, [firestore]);
    const { data: courses, isLoading: isCoursesLoading } = useCollection<Course>(coursesCollectionRef);

    const leadsCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'leads');
    }, [firestore]);
    const { data: leads, isLoading: isLeadsLoading } = useCollection<Lead>(leadsCollectionRef);

    const invoicesCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'invoices');
    }, [firestore]);
    const { data: invoices, isLoading: isInvoicesLoading } = useCollection<Invoice>(invoicesCollectionRef);

    const appointmentsCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'appointments');
    }, [firestore]);
    const { data: appointments, isLoading: isAppointmentsLoading } = useCollection<Appointment>(appointmentsCollectionRef);

    const vouchersCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'vouchers');
    }, [firestore]);
    const { data: vouchers, isLoading: isVouchersLoading } = useCollection<Voucher>(vouchersCollectionRef);

    const campaignsCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'campaigns');
    }, [firestore]);
    const { data: campaigns, isLoading: isCampaignsLoading } = useCollection<Campaign>(campaignsCollectionRef);

    const jobPostingsCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'jobPostings');
    }, [firestore]);
    const { data: jobPostings, isLoading: isJobPostingsLoading } = useCollection<JobPosting>(jobPostingsCollectionRef);

    const candidatesCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'candidates');
    }, [firestore]);
    const { data: candidates, isLoading: isCandidatesLoading } = useCollection<Candidate>(candidatesCollectionRef);

    const staffAttendanceCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'staffAttendanceRecords');
    }, [firestore]);
    const { data: staffAttendanceRecordsFromDb, isLoading: isStaffAttendanceLoading } = useCollection<StaffAttendanceRecord>(staffAttendanceCollectionRef);

    const loadHourlyPayrollFromDb = async (month: number, year: number) => {
        if (!firestore) return;
        const periodKey = getPeriodKey(month, year);
        try {
            const payslipsColl = collection(firestore, 'payrollHourly', periodKey, 'payslips');
            const snapshot = await getDocs(payslipsColl);
            const loaded = snapshot.docs.map(d => d.data() as HourlyPayslip);
            setHourlyPayslips(loaded);
        } catch {
            const permissionError = new FirestorePermissionError({
                operation: 'list',
                path: `payrollHourly/${periodKey}/payslips`,
            });
            errorEmitter.emit('permission-error', permissionError);
            setHourlyPayslips([]);
        }
    };

    const loadPermanentPayrollFromDb = async (month: number, year: number) => {
        if (!firestore) return;
        const periodKey = getPeriodKey(month, year);
        try {
            const payslipsColl = collection(firestore, 'payrollPermanent', periodKey, 'payslips');
            const snapshot = await getDocs(payslipsColl);
            const loaded = snapshot.docs.map(d => d.data() as PermanentPayslip);
            setPermanentPayslips(loaded);
        } catch {
            const permissionError = new FirestorePermissionError({
                operation: 'list',
                path: `payrollPermanent/${periodKey}/payslips`,
            });
            errorEmitter.emit('permission-error', permissionError);
            setPermanentPayslips([]);
        }
    };

    useEffect(() => {
        if (!firestore) return;
        const [year, month] = hourlyPayrollSelectedDate.split('-').map(Number);
        if (!year || !month) return;
        loadHourlyPayrollFromDb(month, year);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [firestore, hourlyPayrollSelectedDate]);

    useEffect(() => {
        if (!firestore) return;
        const [year, month] = permanentPayrollSelectedDate.split('-').map(Number);
        if (!year || !month) return;
        loadPermanentPayrollFromDb(month, year);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [firestore, permanentPayrollSelectedDate]);

    const expensesCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'expenses');
    }, [firestore]);
    const { data: expensesFromDb, isLoading: isExpensesLoading } = useCollection<Expense>(expensesCollectionRef);

    const formatLocalDateYYYYMMDD = (date: Date) => {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    const formatTimeFromMinutes = (totalMinutes: number) => {
        const hours = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
        const minutes = (totalMinutes % 60).toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    // Build "classes for today" for the attendance screen from class schedules.
    // Previously, attendanceClasses was never populated from Firestore classes, causing
    // teachers to see "Không có lớp nào..." even when timetable shows the class.
    useEffect(() => {
        if (!classes) {
            setAttendanceClasses([]);
            return;
        }

        const now = new Date();
        const todayDayIndex = now.getDay();
        const todayDateStr = formatLocalDateYYYYMMDD(now);

        const todaysClasses: ClassForAttendance[] = classes
            .filter(cls => cls.status !== 'Đã kết thúc')
            .filter(cls => {
                const parsed = ScheduleParser.parse(cls.schedule);
                return !!parsed && parsed.days.includes(todayDayIndex);
            })
            .map(cls => {
                const parsed = ScheduleParser.parse(cls.schedule);
                const time = parsed?.timeRange
                    ? `${formatTimeFromMinutes(parsed.timeRange.start)}-${formatTimeFromMinutes(parsed.timeRange.end)}`
                    : cls.schedule;

                const hasAnyRecordForClassToday = attendanceHistory.some(r => r.classCode === cls.classCode && r.date === todayDateStr);
                const students: StudentForAttendance[] = cls.students.map(s => {
                    const existing = attendanceHistory.find(r => r.classCode === cls.classCode && r.date === todayDateStr && r.studentId === s.id);
                    return {
                        id: s.id,
                        name: s.name,
                        profilePictureUrl: s.profilePictureUrl,
                        attendanceStatus: existing?.status ?? 'Not Set',
                    };
                });

                return {
                    id: `${todayDateStr}-${cls.classCode}`,
                    classCode: cls.classCode,
                    courseName: cls.courseName,
                    teacher: cls.teacher,
                    date: todayDateStr,
                    time,
                    status: hasAnyRecordForClassToday ? 'Completed' : 'Pending',
                    students,
                };
            });

        setAttendanceClasses(todaysClasses);
    }, [classes, attendanceHistory]);

    // Persisted staff attendance: hydrate local state from Firestore.
    // Without this, HR check-ins only live in React state and are lost on reload.
    useEffect(() => {
        if (!staffAttendanceRecordsFromDb) return;
        setStaffAttendanceRecords(
            staffAttendanceRecordsFromDb.map((r: any) => ({
                sessionId: r.sessionId ?? r.id,
                status: r.status,
            }))
        );
    }, [staffAttendanceRecordsFromDb]);

    // Persisted student attendance: hydrate local state from Firestore.
    // Without this, class attendance resets after reload and shows "Chờ điểm danh".
    useEffect(() => {
        if (!attendanceRecordsFromDb) return;
        setAttendanceHistory(
            attendanceRecordsFromDb.map((r: any) => ({
                studentId: r.studentId,
                classCode: r.classCode,
                date: r.date,
                status: r.status,
            }))
        );
    }, [attendanceRecordsFromDb]);

    const studentsCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'students');
    }, [firestore]);
    const { data: students, isLoading: isStudentsLoading } = useCollection<Student>(studentsCollectionRef);


    const [currentUser, setCurrentUser] = useState<User | null>(loggedInUser);
    const [activeSectionKey, setActiveSectionKey] = useState('admin');
    const [activeSubPageHref, setActiveSubPageHref] = useState('/overview');

    useEffect(() => {
        if (loggedInUser) {
            setCurrentUser(loggedInUser);
        }
    }, [loggedInUser]);

    const classesForCurrentUser = useMemo(() => {
        if (!currentUser) return [];
        if (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA')) {
            return (classes ?? []).filter(c => c.teacher === currentUser.name || c.ta === currentUser.name);
        }
        return classes ?? [];
    }, [currentUser, classes]);

    const attendanceClassesForCurrentUser = useMemo(() => {
        if (!currentUser) return [];
        if (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA')) {
            const userClassCodes = new Set(classesForCurrentUser.map(c => c.classCode));
            return attendanceClasses.filter(ac => userClassCodes.has(ac.classCode));
        }
        return attendanceClasses;
    }, [currentUser, attendanceClasses, classesForCurrentUser]);

    const attendanceHistoryForCurrentUser = useMemo(() => {
        if (!currentUser) return [];
        if (currentUser.role.includes('TEACHER') || currentUser.role.includes('TA')) {
            const userClassCodes = new Set(classesForCurrentUser.map(c => c.classCode));
            return attendanceHistory.filter(ah => userClassCodes.has(ah.classCode));
        }
        return attendanceHistory;
    }, [currentUser, attendanceHistory, classesForCurrentUser]);

    useEffect(() => {
        if (loggedInUser && !loggedInUser.role.includes('CEO')) {
            setActiveSectionKey('general');
            setActiveSubPageHref('/my-dashboard');
        } else if (loggedInUser) {
            const userSections = filterSectionsForUser(currentUser, sections);
            if (userSections.length > 0) {
                const firstSection = userSections[0];
                setActiveSectionKey(firstSection.key);
                if (firstSection.items.length > 0) {
                    const firstVisibleItem = firstSection.items.find(item => currentUser && inAllowedRoles(currentUser, item.roles) && hasPermissions(currentUser, item.permissions));
                    if (firstVisibleItem) {
                        setActiveSubPageHref(firstVisibleItem.href);
                    }
                }
            }
        }
    }, [currentUser, loggedInUser]);

    const handleViewAsRole = (role: Role) => {
        if (!staffList) return;
        if (loggedInUser && loggedInUser.role.includes(role)) {
            setCurrentUser(loggedInUser);
        } else {
            const representativeUser: User = { id: 'temp-id', employeeId: 'temp-eid', name: `Xem với vai trò ${role}`, role: [role], position: '', email: '', phone: '', startDate: '', status: 'ACTIVE', dob: '', gender: 'Khác', bankAccountNumber: '', bankName: '', profilePictureUrl: '', profileFileUrl: '', permissions: [] };
            setCurrentUser(representativeUser);
        }
    };

    const handleSelectSection = (sectionKey: string) => {
        setActiveSectionKey(sectionKey);
        const section = sections.find(s => s.key === sectionKey);
        if (section) {
            const firstVisibleItem = section.items.find(item => currentUser && inAllowedRoles(currentUser, item.roles) && hasPermissions(currentUser, item.permissions));
            if (firstVisibleItem) {
                if (firstVisibleItem.children && firstVisibleItem.children.length > 0) {
                    const firstChild = firstVisibleItem.children[0];
                    setActiveSubPageHref(firstChild.href);
                } else {
                    setActiveSubPageHref(firstVisibleItem.href);
                }
            }
        }
    }

    const handleAddStudent = (newStudentData: Omit<Student, 'id'>) => {
        if (!firestore) return;

        const studentCount = students?.length ?? 0;
        const nextStudentId = `RTE-S${(studentCount + 1).toString().padStart(4, '0')}`;
        const studentWithId = { ...newStudentData, id: nextStudentId };

        const studentsColl = collection(firestore, 'students');
        const newDocRef = doc(studentsColl, nextStudentId);

        setDoc(newDocRef, studentWithId)
            .then(() => {
                console.log(`New student created with ID: ${nextStudentId}`);
                setModalState({ type: null, data: null });
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: newDocRef.path,
                    operation: 'create',
                    requestResourceData: studentWithId,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleUpdateStudent = (updatedStudent: Student) => {
        if (!firestore) return;
        const studentDocRef = doc(firestore, 'students', updatedStudent.id);
        setDoc(studentDocRef, updatedStudent, { merge: true })
            .then(() => {
                console.log(`Student ${updatedStudent.id} updated.`);
                setModalState({ type: null, data: null });
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: studentDocRef.path,
                    operation: 'update',
                    requestResourceData: updatedStudent,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleDeleteStudent = async (studentId: string): Promise<boolean> => {
        if (!firestore) return false;
        try {
            await deleteDoc(doc(firestore, "students", studentId));
            console.log(`Student ${studentId} deleted from Firestore.`);
            setModalState({ type: null, data: null });
            return true;
        } catch (error) {
            console.error("Error deleting student:", error);
            const permissionError = new FirestorePermissionError({
                path: `students/${studentId}`,
                operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
            return false;
        }
    };


    const handleAddClass = async (newClassData: Omit<ClassInfo, 'classCode' | 'status'>, addedStudentIds: string[]) => {
        if (!firestore) return;
        const year = new Date().getFullYear().toString().slice(-2);
        // Filter classes by course name AND by year from the class code
        const classCountForCourseThisYear = (classes ?? []).filter(c =>
            c.courseName === newClassData.courseName &&
            c.classCode.endsWith(`-${year}`)
        ).length;

        const courseCode = (courses ?? []).find(c => c.name === newClassData.courseName)?.id || 'XXX';

        const newClass: ClassInfo = {
            ...newClassData,
            classCode: `${courseCode}${(classCountForCourseThisYear + 1).toString().padStart(2, '0')}-${year}`,
            status: 'Sắp khai giảng',
        };

        const classDocRef = doc(firestore, 'classes', newClass.classCode);
        try {
            await setDoc(classDocRef, newClass);

            // Remove any added students from waiting list (best-effort).
            const batch = writeBatch(firestore);
            for (const studentId of addedStudentIds) {
                batch.delete(doc(firestore, 'waitingList', studentId));
            }
            await batch.commit();

            setModalState({ type: null, data: null });
        } catch (error) {
            const permissionError = new FirestorePermissionError({
                path: classDocRef.path,
                operation: 'create',
                requestResourceData: newClass,
            });
            errorEmitter.emit('permission-error', permissionError);
        }
    };

    const handleSaveCourse = (originalId: string, courseData: Course) => {
        if (!firestore) return;

        const isIdChanged = originalId !== courseData.id;

        const coursesColl = collection(firestore, 'courses');
        const nextDocRef = doc(coursesColl, courseData.id);
        const prevDocRef = doc(coursesColl, originalId);

        const write = async () => {
            if (isIdChanged) {
                const batch = writeBatch(firestore);
                batch.set(nextDocRef, courseData);
                batch.delete(prevDocRef);
                await batch.commit();
            } else {
                await setDoc(nextDocRef, courseData, { merge: true });
            }
        };

        write()
            .then(() => setModalState({ type: null, data: null }))
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: nextDocRef.path,
                    operation: isIdChanged ? 'update' : 'update',
                    requestResourceData: courseData,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleAddEmployee = async (newEmployeeData: Omit<User, 'id' | 'employeeId'>) => {
        if (!firestore || !staffList) return;
        const auth = getAuth();
        const tempPassword = 'password123'; // Mật khẩu tạm thời

        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                newEmployeeData.email,
                tempPassword
            );
            const authUid = userCredential.user.uid;
            const employeeId = getNextEmployeeId();

            const newUser: User = {
                ...newEmployeeData,
                id: authUid,
                employeeId: employeeId
            };

            const userDocRef = doc(firestore, 'users', authUid);

            await setDoc(userDocRef, newUser);

            setModalState({ type: null, data: null });
            toast({
                title: "Tạo nhân sự thành công!",
                description: (
                    <div>
                        <p>Tài khoản đã được tạo cho {newUser.name}.</p>
                        <p>Email: <strong className="font-mono">{newUser.email}</strong></p>
                        <p>Mật khẩu tạm thời: <strong className="font-mono">{tempPassword}</strong></p>
                        <p className="mt-2 text-red-600">Vui lòng sao chép và gửi thông tin này cho nhân viên một cách an toàn.</p>
                    </div>
                ),
                duration: 15000,
            });

        } catch (authError: any) {
            if (authError.code === 'auth/email-already-in-use') {
                toast({
                    variant: 'destructive',
                    title: "Lỗi tạo tài khoản",
                    description: "Email này đã được sử dụng. Vui lòng chọn một email khác.",
                });
            } else {
                console.error("Firebase Auth user creation failed:", authError);
                toast({
                    variant: 'destructive',
                    title: "Lỗi tạo tài khoản",
                    description: `Không thể tạo tài khoản: ${authError.message}`,
                });
            }
            // Rethrow to stop saving state in modal
            throw authError;
        }
    };


    const handleOpenAddEmployeeModal = (role: Role = 'TEACHER', permissions: Permission[] = []) => {
        setModalState({ type: 'addEmployee', data: { initialRole: role, initialPermissions: permissions } });
    };


    const handleUpdateEmployee = async (updatedEmployeeData: User) => {
        if (!firestore) return;

        const userDocRef = doc(firestore, "users", updatedEmployeeData.id);
        const { id, ...dataToUpdate } = updatedEmployeeData;

        setDoc(userDocRef, dataToUpdate, { merge: true })
            .then(() => {
                if (currentUser && updatedEmployeeData.id === currentUser.id) {
                    setCurrentUser(updatedEmployeeData);
                }
                setTimeout(() => {
                    setModalState({ type: null, data: null });
                }, 500);
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update',
                    requestResourceData: dataToUpdate,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleUpdateClass = (updatedClass: ClassInfo) => {
        if (!firestore) return;
        const classDocRef = doc(firestore, 'classes', updatedClass.classCode);
        setDoc(classDocRef, updatedClass, { merge: true })
            .then(() => setModalState({ type: null, data: null }))
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: classDocRef.path,
                    operation: 'update',
                    requestResourceData: updatedClass,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleAddStudentToClass = async (classCode: string, studentId: string) => {
        if (!firestore || !students) return;
        const cls = (classes ?? []).find(c => c.classCode === classCode);
        const studentToAdd = students.find(s => s.id === studentId);
        if (!cls || !studentToAdd) return;
        if (cls.students.length >= cls.maxStudents) return;
        if (cls.students.some(s => s.id === studentId)) return;

        const updatedClass: ClassInfo = { ...cls, students: [...cls.students, studentToAdd] };
        const classDocRef = doc(firestore, 'classes', classCode);
        try {
            await setDoc(classDocRef, updatedClass, { merge: true });
        } catch {
            const permissionError = new FirestorePermissionError({
                path: classDocRef.path,
                operation: 'update',
                requestResourceData: updatedClass,
            });
            errorEmitter.emit('permission-error', permissionError);
        }
    };

    const handleRemoveStudentFromClass = async (classCode: string, studentId: string) => {
        if (!firestore) return;
        const cls = (classes ?? []).find(c => c.classCode === classCode);
        if (!cls) return;

        const updatedClass: ClassInfo = { ...cls, students: cls.students.filter(s => s.id !== studentId) };
        const classDocRef = doc(firestore, 'classes', classCode);
        try {
            await setDoc(classDocRef, updatedClass, { merge: true });
        } catch {
            const permissionError = new FirestorePermissionError({
                path: classDocRef.path,
                operation: 'update',
                requestResourceData: updatedClass,
            });
            errorEmitter.emit('permission-error', permissionError);
        }
    };

    const handleStartTransfer = (student: Student, fromClass: ClassInfo) => {
        setModalState({ type: 'transferStudent', data: { student, fromClass } });
    };

    const handleConfirmTransfer = async (studentId: string, fromClassCode: string, toClassCode: string) => {
        if (!firestore) return;
        if (!students) { console.error("Students not loaded for transfer"); return; }
        const studentToMove = students.find(s => s.id === studentId);
        if (!studentToMove) { console.error("Student not found for transfer"); return; }
        const fromClass = (classes ?? []).find(c => c.classCode === fromClassCode);
        const toClass = (classes ?? []).find(c => c.classCode === toClassCode);
        if (!fromClass || !toClass) { console.error("One of the classes not found for transfer"); return; }
        if (toClass.students.length >= toClass.maxStudents) { alert('Lớp chuyển đến đã đầy. Vui lòng chọn lớp khác.'); return; }

        const updatedFrom: ClassInfo = { ...fromClass, students: fromClass.students.filter(s => s.id !== studentId) };
        const updatedTo: ClassInfo = {
            ...toClass,
            students: toClass.students.some(s => s.id === studentId) ? toClass.students : [...toClass.students, studentToMove],
        };

        try {
            const batch = writeBatch(firestore);
            batch.set(doc(firestore, 'classes', fromClassCode), updatedFrom, { merge: true });
            batch.set(doc(firestore, 'classes', toClassCode), updatedTo, { merge: true });
            await batch.commit();
            setModalState({ type: null, data: null });
        } catch {
            const permissionError = new FirestorePermissionError({
                path: `classes/${fromClassCode}`,
                operation: 'update',
                requestResourceData: { updatedFrom, updatedTo },
            });
            errorEmitter.emit('permission-error', permissionError);
        }
    };

    const handleConfirmDelete = async (employeeId: string): Promise<boolean> => {
        if (!firestore) return false;
        const userDocRef = doc(firestore, "users", employeeId);

        try {
            await deleteDoc(userDocRef);
            console.log(`User ${employeeId} deleted from Firestore.`);
            setModalState({ type: null, data: null });
            return true;
        } catch (error) {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
            return false;
        }
    };

    const handleUpdateUserRoleAndPermissions = async (userId: string, newRole: Role[], newPermissions: Permission[]) => {
        if (!firestore) return;
        const userDocRef = doc(firestore, "users", userId);

        setDoc(userDocRef, { role: newRole, permissions: newPermissions }, { merge: true })
            .then(() => {
                console.log(`Role and permissions update initiated for user ${userId}.`);
                if (currentUser && currentUser.id === userId) {
                    setCurrentUser(prev => prev ? { ...prev, role: newRole, permissions: newPermissions } : null);
                }
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update',
                    requestResourceData: { role: newRole, permissions: newPermissions },
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleCEOTransfer = async (newCEO: User, oldCEO: User, newRoleForOldCEO: Role) => {
        if (!firestore) return;
        try {
            const batch = writeBatch(firestore);

            const newCEORef = doc(firestore, "users", newCEO.id);
            batch.update(newCEORef, { role: ['CEO'], permissions: rolePermissions['CEO'] }); // Give new CEO full permissions

            const oldCEORef = doc(firestore, "users", oldCEO.id);
            batch.update(oldCEORef, { role: [newRoleForOldCEO], permissions: rolePermissions[newRoleForOldCEO] || [] }); // Set new role and base permissions

            await batch.commit();

            if (currentUser && oldCEO.id === currentUser.id) {
                setCurrentUser(prev => prev ? { ...prev, role: [newRoleForOldCEO], permissions: rolePermissions[newRoleForOldCEO] || [] } : null);
                // force a refresh or redirect to update UI according to new permissions
                window.location.reload();
            }

            console.log(`CEO role transferred to ${newCEO.name}. Old CEO is now ${newRoleForOldCEO}.`);
            setModalState({ type: null, data: null });

        } catch (error) {
            console.error("Error transferring CEO role:", error);
            alert("Could not transfer CEO role. Please try again.");
        }
    };

    const handlePictureUpdate = async (employeeId: string, newPictureUrl: string) => {
        if (!firestore) return;
        const userDocRef = doc(firestore, "users", employeeId);
        setDoc(userDocRef, { profilePictureUrl: newPictureUrl }, { merge: true })
            .then(() => {
                if (modalState.data?.id === employeeId) {
                    setModalState(prev => ({ ...prev, data: { ...prev.data!, profilePictureUrl: newPictureUrl } }));
                }
                if (currentUser && employeeId === currentUser.id) {
                    setCurrentUser(prev => prev ? { ...prev, profilePictureUrl: newPictureUrl } : null);
                }
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update',
                    requestResourceData: { profilePictureUrl: newPictureUrl },
                });
                errorEmitter.emit('permission-error', permissionError);
            })
    };

    const handleUpdateEmployeeKpis = async (employeeId: string, kpis: IndividualKpi[]) => {
        if (!firestore) return;
        const userDocRef = doc(firestore, "users", employeeId);
        setDoc(userDocRef, { individualKpis: kpis }, { merge: true })
            .then(() => {
                console.log(`KPIs updated for user ${employeeId}.`);
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: userDocRef.path,
                    operation: 'update',
                    requestResourceData: { individualKpis: kpis },
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleAddLead = (newLead: Lead) => {
        if (!firestore) return;
        const leadsColl = collection(firestore, 'leads');
        const leadRef = doc(leadsColl, newLead.id);
        setDoc(leadRef, newLead)
            .then(() => setModalState({ type: null, data: null }))
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: leadRef.path,
                    operation: 'create',
                    requestResourceData: newLead,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleUpdateLead = (updatedLead: Lead) => {
        if (!firestore) return;
        const leadRef = doc(firestore, 'leads', updatedLead.id);
        setDoc(leadRef, updatedLead, { merge: true })
            .then(() => {
                // Keep the modal open to see the update
                setModalState(prev => ({ ...prev, data: updatedLead }));
            })
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: leadRef.path,
                    operation: 'update',
                    requestResourceData: updatedLead,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleAddAppointment = (newAppointmentData: Omit<Appointment, 'id' | 'status'>) => {
        if (!firestore) return;
        const newAppointment: Appointment = {
            ...newAppointmentData,
            id: `app${Date.now()}`,
            status: 'scheduled'
        };
        const apptRef = doc(firestore, 'appointments', newAppointment.id);
        setDoc(apptRef, newAppointment)
            .then(() => setModalState({ type: null, data: null }))
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: apptRef.path,
                    operation: 'create',
                    requestResourceData: newAppointment,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    }

    const handleAddCandidate = (newCandidateData: Omit<Candidate, 'id'>) => {
        if (!firestore) return;
        const newCandidate: Candidate = {
            ...newCandidateData,
            id: `CAN${Date.now()}`
        };
        const candidateRef = doc(firestore, 'candidates', newCandidate.id);
        setDoc(candidateRef, newCandidate)
            .then(() => setModalState({ type: null, data: null }))
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: candidateRef.path,
                    operation: 'create',
                    requestResourceData: newCandidate,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleAddInvoice = (newInvoiceData: Omit<Invoice, 'id' | 'status'>) => {
        if (!firestore) return;

        const sanitizeFirestoreData = <T extends Record<string, any>>(data: T): T => {
            return Object.fromEntries(
                Object.entries(data).filter(([, value]) => value !== undefined)
            ) as T;
        };

        const nextInvoiceNumber = (invoices?.length ?? 0) + 1;
        const newInvoice: Invoice = {
            ...newInvoiceData,
            id: `INV-${new Date().getFullYear()}-${String(nextInvoiceNumber).padStart(4, '0')}`,
            status: 'Chưa thanh toán'
        };
        const invoiceRef = doc(firestore, 'invoices', newInvoice.id);
        setDoc(invoiceRef, sanitizeFirestoreData(newInvoice))
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: invoiceRef.path,
                    operation: 'create',
                    requestResourceData: newInvoice,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleUpdateInvoice = (updatedInvoice: Invoice) => {
        if (!firestore) return;

        const sanitizeFirestoreData = <T extends Record<string, any>>(data: T): T => {
            return Object.fromEntries(
                Object.entries(data).filter(([, value]) => value !== undefined)
            ) as T;
        };

        const invoiceRef = doc(firestore, 'invoices', updatedInvoice.id);
        setDoc(invoiceRef, sanitizeFirestoreData(updatedInvoice), { merge: true })
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: invoiceRef.path,
                    operation: 'update',
                    requestResourceData: updatedInvoice,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleAddExpense = (newExpense: Expense) => {
        if (!firestore) return;

        const sanitizeFirestoreData = <T extends Record<string, any>>(data: T): T => {
            return Object.fromEntries(
                Object.entries(data).filter(([, value]) => value !== undefined)
            ) as T;
        };

        const expenseRef = doc(firestore, 'expenses', newExpense.id);
        setDoc(expenseRef, sanitizeFirestoreData(newExpense))
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: expenseRef.path,
                    operation: 'create',
                    requestResourceData: newExpense,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    }

    const handleCreateVoucher = (voucher: Voucher) => {
        if (!firestore) return;
        const voucherRef = doc(firestore, 'vouchers', voucher.id);
        setDoc(voucherRef, voucher)
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: voucherRef.path,
                    operation: 'create',
                    requestResourceData: voucher,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleUpdateVoucher = (voucher: Voucher) => {
        if (!firestore) return;
        const voucherRef = doc(firestore, 'vouchers', voucher.id);
        setDoc(voucherRef, voucher, { merge: true })
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: voucherRef.path,
                    operation: 'update',
                    requestResourceData: voucher,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleSaveCampaign = (campaign: Campaign) => {
        if (!firestore) return;
        const campaignRef = doc(firestore, 'campaigns', campaign.id);
        setDoc(campaignRef, campaign, { merge: true })
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: campaignRef.path,
                    operation: 'update',
                    requestResourceData: campaign,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleDeleteCampaign = (campaignId: string) => {
        if (!firestore) return;
        const campaignRef = doc(firestore, 'campaigns', campaignId);
        deleteDoc(campaignRef)
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: campaignRef.path,
                    operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleUpdateCandidate = (candidate: Candidate) => {
        if (!firestore) return;
        const candidateRef = doc(firestore, 'candidates', candidate.id);
        setDoc(candidateRef, candidate, { merge: true })
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: candidateRef.path,
                    operation: 'update',
                    requestResourceData: candidate,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleAutoStaffAttendance = (sessionId: string) => {
        setStaffAttendanceRecords(prev => {
            const existingRecord = prev.find(r => r.sessionId === sessionId);
            // If it exists and is pending, mark as present. If it doesn't exist, create it as present.
            if (!existingRecord) {
                if (firestore) {
                    const recordRef = doc(firestore, 'staffAttendanceRecords', sessionId);
                    setDoc(recordRef, { sessionId, status: 'PRESENT' }, { merge: true }).catch(() => {
                        const permissionError = new FirestorePermissionError({
                            path: recordRef.path,
                            operation: 'create',
                            requestResourceData: { sessionId, status: 'PRESENT' },
                        });
                        errorEmitter.emit('permission-error', permissionError);
                    });
                }
                return [...prev, { sessionId, status: 'PRESENT' }];
            }
            if (existingRecord.status === 'PENDING') {
                if (firestore) {
                    const recordRef = doc(firestore, 'staffAttendanceRecords', sessionId);
                    setDoc(recordRef, { sessionId, status: 'PRESENT' }, { merge: true }).catch(() => {
                        const permissionError = new FirestorePermissionError({
                            path: recordRef.path,
                            operation: 'update',
                            requestResourceData: { sessionId, status: 'PRESENT' },
                        });
                        errorEmitter.emit('permission-error', permissionError);
                    });
                }
                return prev.map(r => r.sessionId === sessionId ? { ...r, status: 'PRESENT' } : r);
            }
            // If already present or absent (manual override), do nothing.
            return prev;
        });
    };

    const handleUpdateAttendance = (classData: ClassForAttendance, records: Record<string, AttendanceStatus>) => {
        // Update student attendance view
        setAttendanceClasses(prev => prev.map(c => {
            if (c.id === classData.id) {
                return { ...c, status: 'Completed', students: c.students.map(s => ({ ...s, attendanceStatus: records[s.id] || s.attendanceStatus })) };
            }
            return c;
        }));

        // Update historical attendance records
        const newHistoryRecords: AttendanceRecord[] = Object.entries(records).map(([studentId, status]) => ({ studentId, classCode: classData.classCode, date: classData.date, status, }));
        setAttendanceHistory(prev => {
            const otherRecords = prev.filter(r => !(r.classCode === classData.classCode && r.date === classData.date));
            return [...otherRecords, ...newHistoryRecords];
        });

        // Persist to Firestore so reload keeps status.
        if (firestore) {
            try {
                const batch = writeBatch(firestore);
                for (const [studentId, status] of Object.entries(records)) {
                    const recordId = `${classData.date}-${classData.classCode}-${studentId}`;
                    const recordRef = doc(firestore, 'attendanceRecords', recordId);
                    const record: AttendanceRecord = {
                        studentId,
                        classCode: classData.classCode,
                        date: classData.date,
                        status,
                    };
                    batch.set(recordRef, record, { merge: true });
                }
                batch.commit().catch(() => {
                    // Emit a single contextual permission error (batch doesn't map cleanly to a single operation).
                    const permissionError = new FirestorePermissionError({
                        path: 'attendanceRecords',
                        operation: 'write',
                        requestResourceData: { sample: newHistoryRecords[0] },
                    });
                    errorEmitter.emit('permission-error', permissionError);
                });
            } catch {
                // no-op; local state still updates
            }
        }

        if (!staffList) {
            console.error("Staff list not available for auto-attendance.");
            return;
        }
        const originalClass = (classes ?? []).find(c => c.classCode === classData.classCode);
        if (!originalClass) {
            console.error("Original class info not found for auto-attendance.");
            return;
        }

        const teacher = staffList.find(s => s.name === originalClass.teacher);
        const ta = originalClass.ta ? staffList.find(s => s.name === originalClass.ta) : null;

        if (teacher) {
            const teacherSessionId = `${classData.date}-${classData.classCode}-${teacher.id}`;
            handleAutoStaffAttendance(teacherSessionId);
        }

        if (ta) {
            const taSessionId = `${classData.date}-${classData.classCode}-${ta.id}`;
            handleAutoStaffAttendance(taSessionId);
        }
    };

    const handleUpdateStaffAttendance = (sessionId: string, status: 'PRESENT' | 'ABSENT') => {
        if (firestore) {
            const recordRef = doc(firestore, 'staffAttendanceRecords', sessionId);
            setDoc(recordRef, { sessionId, status }, { merge: true }).catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: recordRef.path,
                    operation: 'update',
                    requestResourceData: { sessionId, status },
                });
                errorEmitter.emit('permission-error', permissionError);
            });
        }
        setStaffAttendanceRecords(prev => {
            const existingRecord = prev.find(r => r.sessionId === sessionId);
            if (existingRecord) {
                return prev.map(r => r.sessionId === sessionId ? { ...r, status } : r);
            }
            return [...prev, { sessionId, status }];
        });
    };

    const handleRunHourlyPayroll = (month: number, year: number) => {
        const SESSION_DURATION_HOURS = 1.5;
        if (!staffList) return;
        const teachingStaff = staffList.filter(s => s.role.includes('TEACHER') || s.role.includes('TA'));

        const monthlyPayslips = teachingStaff.map(staff => {
            const relevantRecords = staffAttendanceRecords.filter(r => {
                const parsed = parseStaffAttendanceSessionId(r.sessionId);
                if (!parsed) return false;
                return parsed.year === year && parsed.month === month && parsed.employeeId === staff.id && r.status === 'PRESENT';
            });

            const teachingSessions = relevantRecords.length;
            const teachingHours = teachingSessions * SESSION_DURATION_HOURS;
            const totalPay = teachingHours * (staff.hourlyRate || 0);

            return {
                payslipId: `PAY-${year}${month}-${staff.id}`,
                employeeId: staff.id,
                employeeName: staff.name,
                employeeRole: staff.role,
                month,
                year,
                teachingSessions,
                teachingHours,
                hourlyRate: staff.hourlyRate || 0,
                totalPay,
                status: 'Chưa thanh toán' as 'Chưa thanh toán' | 'Đã thanh toán',
            };
        });
        setHourlyPayslips(monthlyPayslips);

        if (firestore) {
            const periodKey = getPeriodKey(month, year);
            const batch = writeBatch(firestore);
            for (const p of monthlyPayslips) {
                const ref = doc(firestore, 'payrollHourly', periodKey, 'payslips', p.employeeId);
                batch.set(ref, p, { merge: true });
            }
            batch.commit().catch(() => {
                const permissionError = new FirestorePermissionError({
                    operation: 'update',
                    path: `payrollHourly/${periodKey}/payslips`,
                    requestResourceData: { month, year },
                });
                errorEmitter.emit('permission-error', permissionError);
            });
        }
    };

    const handleRunPermanentPayroll = (month: number, year: number) => {
        if (!staffList) return;
        const permanentStaff = staffList.filter(s => s.baseSalary && s.baseSalary > 0 && s.status === 'ACTIVE');

        const monthlyPayslips = permanentStaff.map(staff => {
            const baseSalary = staff.baseSalary || 0;
            return {
                payslipId: `PAY-PERM-${year}${month}-${staff.id}`,
                employeeId: staff.id,
                employeeName: staff.name,
                employeeRole: staff.role,
                month,
                year,
                baseSalary: baseSalary,
                bonus: 0,
                deductions: 0,
                finalSalary: baseSalary,
                status: 'Chưa thanh toán' as 'Chưa thanh toán' | 'Đã thanh toán',
                notes: '',
            };
        });
        setPermanentPayslips(monthlyPayslips);

        if (firestore) {
            const periodKey = getPeriodKey(month, year);
            const batch = writeBatch(firestore);
            for (const p of monthlyPayslips) {
                const ref = doc(firestore, 'payrollPermanent', periodKey, 'payslips', p.employeeId);
                batch.set(ref, p, { merge: true });
            }
            batch.commit().catch(() => {
                const permissionError = new FirestorePermissionError({
                    operation: 'update',
                    path: `payrollPermanent/${periodKey}/payslips`,
                    requestResourceData: { month, year },
                });
                errorEmitter.emit('permission-error', permissionError);
            });
        }
    };

    const handlePersistPermanentPayslip = (payslip: PermanentPayslip) => {
        if (!firestore) return;
        const periodKey = getPeriodKey(payslip.month, payslip.year);
        const ref = doc(firestore, 'payrollPermanent', periodKey, 'payslips', payslip.employeeId);
        setDoc(ref, {
            ...payslip,
            bonus: Number(payslip.bonus) || 0,
            deductions: Number(payslip.deductions) || 0,
        }, { merge: true }).catch(() => {
            const permissionError = new FirestorePermissionError({
                operation: 'update',
                path: ref.path,
                requestResourceData: payslip,
            });
            errorEmitter.emit('permission-error', permissionError);
        });
    };

    const handleUpdateLeaveRequest = (updatedRequest: LeaveRequest) => {
        setLeaveRequests(prev => prev.map(req => req.id === updatedRequest.id ? updatedRequest : req));
        setModalState({ type: null, data: null });
    };

    const handleAddLeaveRequest = (newRequestData: Omit<LeaveRequest, 'id' | 'employeeId' | 'employeeName' | 'employeeRole' | 'status' | 'requestedDate'>) => {
        if (!currentUser) return;

        const newIdNumber = leaveRequests.reduce((max, req) => {
            const num = parseInt(req.id.replace('LR', ''), 10);
            return num > max ? num : max;
        }, 0) + 1;

        const newRequest: LeaveRequest = {
            ...newRequestData,
            id: `LR${newIdNumber.toString().padStart(3, '0')}`,
            employeeId: currentUser.id,
            employeeName: currentUser.name,
            employeeRole: currentUser.role,
            status: 'Chờ duyệt',
            requestedDate: new Date().toISOString().split('T')[0],
        };
        setLeaveRequests(prev => [newRequest, ...prev]);
        setModalState({ type: null, data: null });
    };

    const handleSaveQAReview = (review: QASessionReview) => {
        setQAReviews(prev => {
            const existingIndex = prev.findIndex(r => r.reviewId === review.reviewId);
            if (existingIndex > -1) {
                const updatedReviews = [...prev];
                updatedReviews[existingIndex] = review;
                return updatedReviews;
            }
            return [review, ...prev];
        });
        setModalState({ type: null, data: null });
    };

    const handleConvertLeadToStudent = (lead: Lead, courseId: string) => {
        if (!firestore) return;

        const studentCount = students?.length ?? 0;
        const nextStudentId = `RTE-S${(studentCount + 1).toString().padStart(4, '0')}`;
        const newStudent: Omit<Student, 'id'> = {
            name: lead.name,
            phone: lead.phone,
            dob: '2010-01-01', // Placeholder DOB
            parentName: `PH ${lead.name}`, // Placeholder
            parentPhone: lead.phone,
            profilePictureUrl: `https://placehold.co/150x150/e2e8f0/4a5568?text=${lead.name.charAt(0)}`,
        };
        const studentWithId = { ...newStudent, id: nextStudentId };

        const studentsColl = collection(firestore, 'students');
        const newDocRef = doc(studentsColl, nextStudentId);

        setDoc(newDocRef, studentWithId)
            .then(() => {
                const waitingEntry: WaitingListEntry = { studentId: nextStudentId, courseId: courseId, registeredDate: new Date().toISOString() };
                const waitingRef = doc(firestore, 'waitingList', nextStudentId);
                setDoc(waitingRef, waitingEntry).catch(() => {
                    const permissionError = new FirestorePermissionError({
                        path: waitingRef.path,
                        operation: 'create',
                        requestResourceData: waitingEntry,
                    });
                    errorEmitter.emit('permission-error', permissionError);
                });
                const leadRef = doc(firestore, 'leads', lead.id);
                setDoc(leadRef, { status: 'Đã chốt' }, { merge: true }).catch(() => {
                    const permissionError = new FirestorePermissionError({
                        path: leadRef.path,
                        operation: 'update',
                        requestResourceData: { status: 'Đã chốt' },
                    });
                    errorEmitter.emit('permission-error', permissionError);
                });
                console.log(`Lead ${lead.name} converted to Student ${nextStudentId} and added to waiting list for course ${courseId}.`);
                setModalState({ type: null, data: null });
            })
            .catch(error => {
                const permissionError = new FirestorePermissionError({
                    path: newDocRef.path,
                    operation: 'create',
                    requestResourceData: studentWithId,
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const getNextEmployeeId = () => {
        if (!staffList) return 'RTE001';
        const maxId = staffList.reduce((max, user) => {
            const num = parseInt(String(user.employeeId || '').replace('RTE', ''), 10);
            return num > max ? num : max;
        }, 0);
        return `RTE${(maxId + 1).toString().padStart(3, '0')}`;
    };

    const teachingLogs = useMemo(() => {
        if (!currentUser || !staffList) return [];
        const SESSION_DURATION_HOURS = 1.5;
        return staffAttendanceRecords
            .filter(record => record.status === 'PRESENT')
            .map(record => {
                const sessionIdParts = record.sessionId.split('-');
                const date = sessionIdParts.slice(0, 3).join('-');
                const employeeId = sessionIdParts.pop(); // This is the auth UID
                const classCode = sessionIdParts.slice(3).join('-');

                if (!employeeId || !classCode) {
                    return null;
                }

                const employee = staffList.find(s => s.id === employeeId);
                const classInfo = (classes ?? []).find(c => c.classCode === classCode);

                return {
                    logId: `LOG-${record.sessionId}`,
                    date,
                    employeeId,
                    employeeName: employee?.name ?? `Không tìm thấy nhân sự (${employeeId})`,
                    employeeRole: employee?.role ?? ([] as Role[]),
                    classCode,
                    courseName: classInfo?.courseName ?? `Không tìm thấy lớp (${classCode})`,
                    sessionDuration: SESSION_DURATION_HOURS,
                };
            })
            .filter((log): log is Exclude<typeof log, null> => log !== null)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [staffAttendanceRecords, staffList, classes, currentUser]);

    const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
    const handleApplyAISuggestion = (role: Role[], permissions: Permission[]) => {
        setIsSuggestModalOpen(false);
        handleOpenAddEmployeeModal(role[0], permissions);
    };


    if (isStaffLoading || isStudentsLoading || isAttendanceRecordsLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-green-100">
                <Loader2 className="animate-spin text-green-600" size={48} />
                <p className="ml-4">Đang tải dữ liệu...</p>
            </div>
        );
    }

    if (!staffList || !students) {
        return <div className="text-center p-8">Không thể tải dữ liệu nhân sự hoặc học viên.</div>;
    }

    const renderPage = () => {
        const currentPageConfig = sections.flatMap(s => s.items).find(item => item.href === activeSubPageHref) || sections.flatMap(s => s.items).flatMap(i => i.children || []).find(child => child.href === activeSubPageHref);
        if (!hasPermissions(currentUser, currentPageConfig?.permissions)) {
            return (<div title="Truy cập bị từ chối" > <div className="text-center p-8"> <p>Bạn không có quyền truy cập vào chức năng này.</p> <p className="text-sm text-gray-500">Vui lòng liên hệ quản trị viên để biết thêm chi tiết.</p> </div> </div>);
        }

        switch (activeSubPageHref) {
            case '/my-dashboard': return <PersonalDashboardPage currentUser={currentUser} classes={classes ?? []} attendanceHistory={attendanceHistory} hourlyPayslips={hourlyPayslips} permanentPayslips={permanentPayslips} appointments={appointments ?? []} onViewProfile={() => setModalState({ type: 'viewEmployee', data: currentUser })} onOpenLeaveForm={() => setModalState({ type: 'addLeaveRequest', data: currentUser })} onNavigate={setActiveSubPageHref} onViewPayslip={(p) => setModalState({ type: 'viewPayslip', data: p })} onAddAppointment={() => setModalState({ type: 'addAppointment', data: null })} />;
            case '/overview': return <CEOOverviewSection invoices={invoices ?? []} leads={leads ?? []} students={students} classes={classes ?? []} kpiTargets={kpiTargets} />;
            case '/admin/reports': return <ConsolidatedReportsPage invoices={invoices ?? []} leads={leads ?? []} students={students} />;
            case '/admin/kpi-evaluation': return <KpiEvaluationPage kpiTargets={kpiTargets} invoices={invoices ?? []} leads={leads ?? []} classes={classes ?? []} students={students} staff={staffList} vouchers={vouchers ?? []} onNavigate={setActiveSubPageHref} />;
            case '/hr/overview': return <HROverviewPage staff={staffList} kpiTargets={kpiTargets} />;
            case '/hr/employees': return <HREmployeesPage
                allStaff={staffList}
                onView={(emp) => setModalState({ type: 'viewEmployee', data: emp })}
                onEdit={(emp) => setModalState({ type: 'editEmployee', data: emp })}
                onAdd={() => handleOpenAddEmployeeModal()}
                onManageKpis={(emp) => setModalState({ type: 'manageKpis', data: emp })}
                currentUser={currentUser}
            />;
            case '/hr/recruitment': return <RecruitmentPage
                jobPostings={jobPostings ?? []}
                candidates={candidates ?? []}
                onUpdateCandidate={handleUpdateCandidate}
                onAddCandidate={() => setModalState({ type: 'addCandidate', data: null })}
            />;
            case '/hr/attendance': return <TeacherAttendancePage classes={classesForCurrentUser} staff={staffList} attendanceRecords={staffAttendanceRecords} onUpdateAttendance={handleUpdateStaffAttendance} currentUser={currentUser} />;
            case '/hr/leaves': return <LeaveRequestPage requests={leaveRequests} allStaff={staffList} currentUser={currentUser} onViewDetails={(req) => setModalState({ type: 'viewLeaveRequest', data: req })} onUpdateRequest={handleUpdateLeaveRequest} />;
            case '/admissions/overview': return <AdmissionsOverviewPage leads={leads ?? []} staff={staffList} kpiTargets={kpiTargets} />;
            case '/admissions/students': return <StudentsPage students={students} onAddStudent={() => setModalState({ type: 'addStudent', data: null })} />;
            case '/academic/overview': return <AcademicOverviewPage classes={classes ?? []} attendanceHistory={attendanceHistory} students={students} kpiTargets={kpiTargets} currentUser={currentUser} />;
            case '/academic/students': return <AcademicStudentsPage students={students} classes={classes ?? []} courses={courses ?? []} onEdit={(s) => setModalState({ type: 'editStudent', data: s })} onDelete={(s) => setModalState({ type: 'deleteStudent', data: s })} />;
            case '/academic/teaching-logs': return <TeachingLogsPage logs={teachingLogs} staffList={staffList} currentUser={currentUser} />;
            case '/academic/attendance': return <AttendancePage classesForToday={attendanceClassesForCurrentUser} onUpdateAttendance={handleUpdateAttendance} currentUser={currentUser} />;
            case '/academic/attendance-report': return <AttendanceReportPage classes={classesForCurrentUser} attendanceHistory={attendanceHistoryForCurrentUser} currentUser={currentUser} />;
            case '/academic/resources': return <AcademicResourcesPage />;
            case '/academic/qa': return <QAPage classes={classes ?? []} staff={staffList} reviews={qaReviews} onSaveReview={handleSaveQAReview} />;
            case '/settings/rbac': return <RBACPage
                staff={staffList}
                currentUser={currentUser}
                onUpdateUserRole={handleUpdateUserRoleAndPermissions}
                onInitiateCEOTransfer={(newCEO) => setModalState({ type: 'transferCEO', data: { newCEO, oldCEO: currentUser } })}
                onAddEmployee={() => handleOpenAddEmployeeModal()}
                onOpenAISuggest={() => setIsSuggestModalOpen(true)}
            />;
            case '/settings/kpi/finance':
            case '/settings/kpi/marketing':
            case '/settings/kpi/admissions':
            case '/settings/kpi/academic':
            case '/settings/kpi/hr':
                return <KpiSettingsPage department={activeSubPageHref.split('/').pop() as any} kpiTargets={kpiTargets} setKpiTargets={setKpiTargets} />;
            case '/academic/classes': return <ClassesAndTimetablePage
                classes={classesForCurrentUser}
                courses={courses ?? []}
                staff={staffList}
                onAddClass={handleAddClass}
                students={students}
                waitingList={waitingList ?? []}
                onManageClass={(cls) => setModalState({ type: 'viewClass', data: cls })}
                onEditClass={(cls) => setModalState({ type: 'editClass', data: cls })}
                allClasses={classes ?? []}
                currentUser={currentUser}
            />;
            case '/academic/courses': return <CoursesPage courses={courses ?? []} onSaveCourse={handleSaveCourse} />;
            case '/finance/overview': return <FinancialOverviewPage invoices={invoices ?? []} hourlyPayslips={hourlyPayslips} permanentPayslips={permanentPayslips} classes={classes ?? []} kpiTargets={kpiTargets} />;
            case '/finance/invoices': return <InvoicesPage invoices={(invoices ?? []).slice().sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())} students={students} classes={classes ?? []} courses={courses ?? []} onUpdateInvoice={handleUpdateInvoice} onViewDetails={(invoice) => setModalState({ type: 'viewInvoice', data: invoice })} onSendReminder={(invoice, student) => setModalState({ type: 'sendReminder', data: { invoice, student, classInfo: (classes ?? []).find(c => c.classCode === invoice.classCode) } })} onAddInvoice={handleAddInvoice} />;
            case '/finance/payroll-hourly':
                return (
                    <HourlyPayrollPage
                        payslips={hourlyPayslips}
                        onRunPayroll={handleRunHourlyPayroll}
                        selectedDate={hourlyPayrollSelectedDate}
                        onSelectedDateChange={setHourlyPayrollSelectedDate}
                        currentUser={currentUser}
                    />
                );
            case '/finance/payroll-permanent':
                return (
                    <PermanentStaffPayrollPage
                        payslips={permanentPayslips}
                        setPayslips={setPermanentPayslips}
                        onRunPayroll={handleRunPermanentPayroll}
                        selectedDate={permanentPayrollSelectedDate}
                        onSelectedDateChange={setPermanentPayrollSelectedDate}
                        onPersistPayslip={handlePersistPermanentPayslip}
                        currentUser={currentUser}
                    />
                );
            case '/finance/expenses':
                return (
                    <ExpensesPage
                        currentUser={currentUser}
                        expenses={(expensesFromDb ?? []).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())}
                        isLoading={isExpensesLoading}
                        onAddExpense={handleAddExpense}
                    />
                );
            case '/admissions/leads': return <CRMLeadsPage staff={staffList.filter(s => Array.isArray(s.role) && (s.role.includes('ADMISSIONS') || s.role.includes('CEO')))} onAddLead={() => setModalState({ type: 'addLead', data: null })} leads={leads ?? []} onViewLead={(lead) => setModalState({ type: 'viewLead', data: lead })} onConvertLead={(lead) => setModalState({ type: 'convertLead', data: lead })} onUpdateLead={handleUpdateLead} campaigns={campaigns ?? []} />;
            case '/admissions/schedule': return <AdmissionsSchedulePage leads={leads ?? []} staff={staffList.filter(s => Array.isArray(s.role) && s.role.includes('ADMISSIONS') || s.role.includes('CEO'))} appointments={appointments ?? []} onAddAppointment={handleAddAppointment} />;
            case '/marketing/overview': return <MarketingOverviewPage leads={leads ?? []} vouchers={vouchers ?? []} kpiTargets={kpiTargets} />;
            case '/marketing/offers': return <OffersPage vouchers={vouchers ?? []} onCreateVoucher={handleCreateVoucher} onUpdateVoucher={handleUpdateVoucher} />;
            case '/marketing/campaigns': return <MarketingCampaignsPage campaigns={campaigns ?? []} onSaveCampaign={handleSaveCampaign} onDeleteCampaign={handleDeleteCampaign} vouchers={vouchers ?? []} leads={leads ?? []} currentUser={currentUser} />;
            default:
                const Icon = currentPageConfig?.icon || Settings;
                return <DummyPage title={currentPageConfig?.label || "Không tìm thấy trang"} icon={Icon} />;
        }
    };
    const mockNotifications = [
        { id: 1, icon: FileText, text: "Bảng lương tháng 8 của bạn đã có.", time: "2 giờ trước", color: "text-blue-500 bg-blue-100" },
        { id: 2, icon: CheckCircle2, text: "Yêu cầu nghỉ phép ngày 20/09 đã được duyệt.", time: "1 ngày trước", color: "text-green-500 bg-green-100" },
        { id: 3, icon: UserSquare, text: "Lớp KST01-25 có học viên mới: Lê Văn C.", time: "2 ngày trước", color: "text-purple-500 bg-purple-100" },
    ];

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-green-100 font-sans text-gray-800">
            <Sidebar
                user={currentUser}
                isCollapsed={isSidebarCollapsed}
                onToggleCollapse={() => setSidebarCollapsed(!isSidebarCollapsed)}
                activeSectionKey={activeSectionKey}
                onSelectSection={handleSelectSection}
                activeSubPageHref={activeSubPageHref}
                onSelectSubPage={setActiveSubPageHref}
            />
            <main className="flex-1 flex flex-col h-screen">
                <header className="sticky top-0 z-20 flex-shrink-0 backdrop-blur supports-[backdrop-filter]:bg-white/70 bg-white/60 border-b border-green-200">
                    <div className="max-w-[1600px] mx-auto p-3 flex items-center justify-between h-[68px]">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                {sections.flatMap(s => s.items).find(i => i.href === activeSubPageHref)?.label || sections.flatMap(s => s.items).flatMap(i => i.children || []).find(child => child.href === activeSubPageHref)?.label || 'Dashboard'}
                            </h2>
                        </div>
                        <div className="flex items-center gap-4">
                            {loggedInUser && loggedInUser.role.includes('CEO') && (
                                <div className="flex items-center gap-2">
                                    <label className="text-sm font-medium text-gray-600">Vai trò:</label>
                                    <select
                                        value={currentUser?.role[0]}
                                        onChange={(e) => handleViewAsRole(e.target.value as Role)}
                                        className="bg-green-100 text-green-800 rounded-lg p-1.5 text-sm border border-green-200 focus:ring-2 focus:ring-green-400 outline-none"
                                    >
                                        {(Object.keys(rolePermissions) as (keyof typeof rolePermissions)[]).map(role => (<option key={role} value={role}>{role}</option>))}
                                    </select>
                                </div>
                            )}
                            <div className="flex items-center gap-2 bg-green-100 border border-green-200 px-3 py-1.5 rounded-lg">
                                <span className="font-semibold text-gray-800">{currentUser?.name}</span>
                                <span className="text-xs bg-green-200 text-green-800 px-2 py-0.5 rounded-full">
                                    {currentUser && Array.isArray(currentUser.role) ? currentUser.role.join(', ') : currentUser?.role}
                                </span>
                            </div>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="relative p-2 rounded-full hover:bg-green-100">
                                        <Bell size={20} />
                                        <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-80">
                                    <DropdownMenuLabel>Thông báo</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {mockNotifications.map((notif) => {
                                        const Icon = notif.icon;
                                        return (
                                            <DropdownMenuItem key={notif.id} className="flex gap-3 py-2 px-3">
                                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${notif.color}`}>
                                                    <Icon size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-800 whitespace-normal">{notif.text}</p>
                                                    <p className="text-xs text-gray-500 mt-0.5">{notif.time}</p>
                                                </div>
                                            </DropdownMenuItem>
                                        );
                                    })}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>
                <div className="flex-1 overflow-y-auto p-4 lg:p-6">
                    <div className="max-w-[1600px] mx-auto">
                        {renderPage()}
                    </div>
                </div>
            </main>
            {modalState.type === 'viewEmployee' && modalState.data && (
                <EmployeeDetailModal
                    employee={modalState.data}
                    currentUser={currentUser}
                    onClose={() => setModalState({ type: null, data: null })}
                    onEdit={() => setModalState({ type: 'editEmployee', data: modalState.data })}
                    onDelete={() => setModalState({ type: 'deleteEmployee', data: modalState.data })}
                    onPictureUpdate={handlePictureUpdate}
                />
            )}
            {modalState.type === 'editEmployee' && modalState.data && (
                <EmployeeEditModal
                    employee={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleUpdateEmployee}
                />
            )}
            {modalState.type === 'deleteEmployee' && modalState.data && (
                <EmployeeDeleteModal
                    employee={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                    onConfirm={handleConfirmDelete}
                />
            )}
            {modalState.type === 'addEmployee' && staffList && (
                <EmployeeAddModal
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleAddEmployee}
                    nextId={getNextEmployeeId()}
                    initialData={modalState.data}
                />
            )}
            {modalState.type === 'manageKpis' && modalState.data && (
                <IndividualKpiModal
                    employee={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleUpdateEmployeeKpis}
                />
            )}
            {modalState.type === 'viewClass' && modalState.data && (
                <ClassDetailModal
                    classInfo={modalState.data}
                    allStudents={students}
                    onClose={() => setModalState({ type: null, data: null })}
                    onAddStudent={handleAddStudentToClass}
                    onRemoveStudent={handleRemoveStudentFromClass}
                    onStartTransfer={handleStartTransfer}
                />
            )}
            {modalState.type === 'editClass' && modalState.data && (
                <ClassEditModal
                    classInfo={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleUpdateClass}
                    staff={staffList}
                    allClasses={classes ?? []}
                />
            )}
            {modalState.type === 'transferStudent' && modalState.data && (
                <ClassTransferModal
                    student={modalState.data.student}
                    fromClass={modalState.data.fromClass}
                    allClasses={classes ?? []}
                    onClose={() => setModalState({ type: null, data: null })}
                    onConfirmTransfer={handleConfirmTransfer}
                />
            )}
            {modalState.type === 'transferCEO' && modalState.data && (
                <CEOTransferModal
                    newCEO={modalState.data.newCEO}
                    oldCEO={modalState.data.oldCEO}
                    onClose={() => setModalState({ type: null, data: null })}
                    onConfirm={handleCEOTransfer}
                />
            )}
            {modalState.type === 'addStudent' && (
                <StudentAddModal
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleAddStudent}
                />
            )}
            {modalState.type === 'editStudent' && modalState.data && (
                <StudentEditModal
                    student={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleUpdateStudent}
                />
            )}
            {modalState.type === 'deleteStudent' && modalState.data && (
                <StudentDeleteModal
                    student={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                    onConfirm={handleDeleteStudent}
                />
            )}
            {modalState.type === 'addLead' && staffList && (
                <LeadAddModal
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleAddLead}
                    salesStaff={staffList.filter(s => Array.isArray(s.role) && (s.role.includes('ADMISSIONS') || s.role.includes('CEO')))}
                    campaigns={campaigns ?? []}
                />
            )}
            {modalState.type === 'viewLead' && modalState.data && currentUser && (
                <LeadDetailModal
                    lead={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                    onUpdateLead={handleUpdateLead}
                    currentUser={currentUser}
                    campaigns={campaigns ?? []}
                />
            )}
            {modalState.type === 'convertLead' && modalState.data && (
                <LeadConversionModal
                    lead={modalState.data}
                    courses={courses ?? []}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleConvertLeadToStudent}
                />
            )}
            {modalState.type === 'addLeaveRequest' && modalState.data && (
                <LeaveRequestFormModal
                    currentUser={modalState.data}
                    allClasses={classes ?? []}
                    allStaff={staffList}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSubmit={handleAddLeaveRequest}
                />
            )}
            {modalState.type === 'viewLeaveRequest' && modalState.data && (
                <LeaveRequestDetailModal
                    request={modalState.data}
                    currentUser={currentUser}
                    onClose={() => setModalState({ type: null, data: null })}
                    onUpdateRequest={handleUpdateLeaveRequest}
                    allClasses={classes ?? []}
                    allStaff={staffList}
                />
            )}
            {modalState.type === 'viewInvoice' && modalState.data && (
                <InvoiceDetailModal
                    invoice={modalState.data}
                    student={students.find(s => s.id === modalState.data.studentId)}
                    onClose={() => setModalState({ type: null, data: null })}
                />
            )}
            {modalState.type === 'sendReminder' && modalState.data && (
                <ReminderModal
                    invoice={modalState.data.invoice}
                    student={modalState.data.student}
                    classInfo={modalState.data.classInfo}
                    onClose={() => setModalState({ type: null, data: null })}
                />
            )}
            {modalState.type === 'viewPayslip' && modalState.data && (
                <PayslipDetailModal
                    payslip={modalState.data}
                    onClose={() => setModalState({ type: null, data: null })}
                />
            )}
            {modalState.type === 'addAppointment' && currentUser && staffList && (
                <AppointmentAddModal
                    leads={leads ?? []}
                    staff={staffList}
                    currentUser={currentUser}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleAddAppointment}
                />
            )}
            {modalState.type === 'addCandidate' && (
                <CandidateAddModal
                    jobs={jobPostings ?? []}
                    onClose={() => setModalState({ type: null, data: null })}
                    onSave={handleAddCandidate}
                />
            )}
            {isSuggestModalOpen && staffList && (
                <SuggestPermissionsModal
                    allStaff={staffList}
                    onApply={handleApplyAISuggestion}
                    onClose={() => setIsSuggestModalOpen(false)}
                />
            )}
        </div>
    );
}

function App() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();

    useEffect(() => {
        const seedFirestoreAdminDoc = async () => {
            if (!firestore || !user) return;
            if (user.email !== 'rte.edu.vn@gmail.com') return;

            const userDocRef = doc(firestore, 'users', user.uid);
            const userDocSnap = await getDoc(userDocRef);

            const adminData = {
                id: user.uid,
                employeeId: "RTE000",
                name: 'RTE Admin',
                role: ['CEO'],
                position: 'CEO',
                email: 'rte.edu.vn@gmail.com',
                phone: '0123456789',
                startDate: new Date().toISOString().split('T')[0],
                status: 'ACTIVE' as const,
                dob: '1980-01-01',
                gender: 'Khác' as const,
                bankAccountNumber: '1234567890',
                bankName: 'Techcombank',
                profilePictureUrl: `https://placehold.co/150x150/e2e8f0/4a5568?text=CEO`,
                profileFileUrl: '#',
                baseSalary: 100000000,
                hourlyRate: 0,
                permissions: rolePermissions['CEO'],
            };

            if (!userDocSnap.exists()) {
                console.log('Admin user document does not exist. Seeding...');
                try {
                    // The new security rule allows user to create their own document
                    await setDoc(userDocRef, adminData);
                    console.log('Admin user document successfully created in Firestore.');
                    // Force a reload to apply new permissions after creation
                    window.location.reload();
                } catch (error) {
                    console.error('Error seeding admin user document:', error);
                    // Emit a permission error to be displayed if even creation fails
                    const permissionError = new FirestorePermissionError({
                        path: userDocRef.path,
                        operation: 'create',
                        requestResourceData: adminData,
                    });
                    errorEmitter.emit('permission-error', permissionError);
                }
            } else {
                // Optional: If the doc exists but the role is wrong, fix it.
                // This might fail if permissions aren't set up for CEO to update yet,
                // but it's a good "self-healing" mechanism.
                const currentData = userDocSnap.data();
                if (!currentData.role || !currentData.role.includes('CEO')) {
                    console.log('Admin user has incorrect role. Attempting to fix...');
                    try {
                        await setDoc(userDocRef, { role: ['CEO'], permissions: rolePermissions['CEO'] }, { merge: true });
                        console.log('Admin role fixed. Reloading...');
                        window.location.reload();
                    } catch (error) {
                        console.error("Failed to fix admin role, likely due to restrictive update rules.", error)
                    }
                }
            }
        };

        seedFirestoreAdminDoc();
    }, [firestore, user]);


    const userDocRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return doc(firestore, "users", user.uid);
    }, [firestore, user]);

    const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

    const staffCollectionRef = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'users');
    }, [firestore, user]);

    const { data: staffList, isLoading: isStaffLoading } = useCollection<User>(staffCollectionRef);

    if (isUserLoading || (user && (isUserDataLoading || isStaffLoading))) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-green-100">
                <Loader2 className="animate-spin text-green-600" size={48} />
            </div>
        );
    }

    if (!user || !userData) {
        return <LoginPage />;
    }

    return <RTEDashboard loggedInUser={userData} staffList={staffList} isStaffLoading={isStaffLoading} />;
}

export default App;
