
'use client';
import React, { useMemo, useState } from "react";
import { Search, AlertTriangle, Shield, Check, Info, ChevronDown, Sparkles, Loader2, UserPlus } from "lucide-react";
import { User, Role, Permission } from "@/lib/types";
import { rolePermissions, allPermissions } from "@/lib/rbac-config";
import { Section, Modal } from "./ui-elements";
import { hasPermissions } from "@/lib/utils";
import { suggestPermissions, SuggestPermissionsOutput } from "@/ai/flows/suggest-permissions-flow";


export const CEOTransferModal = ({ oldCEO, newCEO, onClose, onConfirm }: {
    oldCEO: User,
    newCEO: User,
    onClose: () => void,
    onConfirm: (newCEO: User, oldCEO: User, newRoleForOldCEO: Role) => void
}) => {
    const availableRoles = (Object.keys(rolePermissions) as Role[]).filter(r => r !== 'CEO');
    const [newRoleForOldCEO, setNewRoleForOldCEO] = useState<Role>(availableRoles[0]);

    const handleConfirm = () => {
        onConfirm(newCEO, oldCEO, newRoleForOldCEO);
    };

    return (
        <Modal title="Xác nhận Chuyển giao vai trò CEO" onClose={onClose}>
            <div className="text-center p-4">
                <AlertTriangle className="mx-auto h-12 w-12 text-red-600" />
                <h3 className="mt-4 text-xl font-bold text-gray-900">
                    Hành động Cực kỳ Quan trọng!
                </h3>
                <p className="mt-2 text-md text-gray-600">
                    Bạn sắp chuyển giao vai trò <strong className="font-semibold text-red-700">CEO</strong> cho nhân sự:
                </p>
                <div className="my-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-lg font-bold text-gray-900">{newCEO.name}</p>
                    <p className="text-sm text-gray-500">{newCEO.email}</p>
                </div>
                <p className="text-md text-gray-600">
                    Sau khi chuyển giao, bạn sẽ mất toàn bộ quyền của CEO. Vui lòng chọn vai trò mới cho tài khoản của bạn:
                </p>
                <select
                    value={newRoleForOldCEO}
                    onChange={(e) => setNewRoleForOldCEO(e.target.value as Role)}
                    className="mt-4 w-full max-w-xs mx-auto p-2 border border-gray-300 rounded-md"
                >
                    {availableRoles.map(role => (
                        <option key={role} value={role}>{role}</option>
                    ))}
                </select>
                <p className="mt-4 text-xs text-red-700 bg-red-50 p-2 rounded-lg">
                    <AlertTriangle className="inline-block h-4 w-4 mr-1" />
                    Hành động này không thể hoàn tác một cách dễ dàng. Bạn sẽ cần CEO mới phân quyền lại cho mình.
                </p>
            </div>
            <div className="mt-6 flex justify-center gap-4 border-t pt-5">
                <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-semibold">
                    Hủy bỏ
                </button>
                <button
                    type="button"
                    onClick={handleConfirm}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-bold"
                >
                    Xác nhận Chuyển giao
                </button>
            </div>
        </Modal>
    );
};


const PermissionsManager = ({ user, currentUser, onSaveChanges }: { user: User, currentUser: User | null, onSaveChanges: (userId: string, newRoles: Role[], newPermissions: Permission[]) => void }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedRoles, setSelectedRoles] = useState<Set<Role>>(new Set(Array.isArray(user.role) ? user.role : [user.role]));
    const [customPermissions, setCustomPermissions] = useState<Set<Permission>>(new Set(user.permissions || []));

    const basePermissions = useMemo(() => {
        const perms = new Set<Permission>();
        selectedRoles.forEach(role => {
            (rolePermissions[role] || []).forEach(p => perms.add(p));
        });
        return perms;
    }, [selectedRoles]);

    const permissionCategories = useMemo(() => {
        return allPermissions.reduce((acc, p) => {
            if (!acc[p.category]) acc[p.category] = [];
            acc[p.category].push(p);
            return acc;
        }, {} as Record<string, typeof allPermissions>);
    }, []);

    const handleRoleToggle = (role: Role) => {
        setSelectedRoles(prev => {
            const newSet = new Set(prev);
            if (newSet.has(role)) {
                newSet.delete(role);
            } else {
                if (newSet.size < 2) {
                    newSet.add(role);
                } else {
                    alert('Một nhân viên chỉ có thể đảm nhiệm tối đa 2 vai trò.');
                }
            }
            return newSet;
        });
    };

    const handlePermissionToggle = (permission: Permission) => {
        setCustomPermissions(prev => {
            const newSet = new Set(prev);
            if (newSet.has(permission)) {
                newSet.delete(permission);
            } else {
                newSet.add(permission);
            }
            return newSet;
        });
    };

    const handleSave = () => {
        if (selectedRoles.size === 0) {
            alert('Nhân viên phải có ít nhất một vai trò chính.');
            return;
        }
        onSaveChanges(user.id, Array.from(selectedRoles), Array.from(customPermissions));
        setIsOpen(false);
    };

    const handleCancel = () => {
        setSelectedRoles(new Set(Array.isArray(user.role) ? user.role : [user.role]));
        setCustomPermissions(new Set(user.permissions || []));
        setIsOpen(false);
    }

    const allRoles = (Object.keys(rolePermissions) as Role[]);
    const canChangeCEORole = currentUser?.id === user.id && user.role.includes('CEO');

    return (
        <div>
            <button onClick={() => setIsOpen(true)} className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                Quản lý
            </button>
            {isOpen && (
                <Modal title={`Phân quyền chi tiết cho: ${user.name}`} onClose={handleCancel}>
                    <div className="space-y-6">
                        <div className="p-4 bg-gray-50 border rounded-lg">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Vai trò chính (chọn tối đa 2)</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                {allRoles.map(role => {
                                    const isChecked = selectedRoles.has(role);
                                    const isCEOBeingEdited = user.role.includes('CEO');
                                    let isRoleDisabled = !isChecked && selectedRoles.size >= 2;

                                    // Prevent CEO role from being removed from a CEO
                                    if (role === 'CEO' && isCEOBeingEdited) {
                                        isRoleDisabled = true;
                                    }

                                    return (
                                        <label key={role} className={`flex items-center gap-2 p-2 border rounded-md transition-all ${isChecked ? 'bg-green-100 border-green-300' : 'bg-white'} ${isRoleDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-green-400'}`}>
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => handleRoleToggle(role)}
                                                disabled={isRoleDisabled}
                                                className="h-4 w-4 rounded text-green-600 focus:ring-green-500 border-gray-300"
                                            />
                                            <span className="text-sm font-medium">{role}</span>
                                        </label>
                                    )
                                })}
                            </div>
                            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                                <Info size={12} /> Vai trò chính quyết định bộ quyền cơ bản của người dùng.
                            </p>
                        </div>

                        <div>
                            <h4 className="font-semibold text-gray-800 mb-2">Tùy chỉnh quyền hạn</h4>
                            <p className="text-xs text-gray-500 mb-4">
                                Bổ sung hoặc tùy chỉnh các quyền hạn riêng cho người dùng này. Các quyền có dấu <Check size={12} className="inline text-green-600" /> màu xanh là quyền cơ bản của vai trò đã chọn.
                            </p>
                            <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                                {Object.entries(permissionCategories).map(([category, perms]) => (
                                    <div key={category}>
                                        <p className="font-semibold text-sm text-gray-600 mb-2 capitalize">{category}</p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
                                            {perms.map(p => {
                                                const isBase = basePermissions.has(p.id);
                                                const isCustom = customPermissions.has(p.id);
                                                const isChecked = isBase || isCustom;

                                                return (
                                                    <label key={p.id} className="flex items-center gap-2 text-sm">
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            onChange={() => handlePermissionToggle(p.id)}
                                                            disabled={isBase}
                                                            className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300 disabled:opacity-70 disabled:cursor-not-allowed"
                                                        />
                                                        <span className={`${isBase ? 'text-gray-500' : 'text-gray-800'}`}>{p.description}</span>
                                                        {isBase && <span title="Quyền từ vai trò"><Check size={14} className="text-green-600" /></span>}
                                                    </label>
                                                )
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                    <div className="mt-8 flex justify-end gap-3 border-t pt-5">
                        <button type="button" onClick={handleCancel} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-semibold">
                            Hủy
                        </button>
                        <button type="button" onClick={handleSave} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                            Lưu thay đổi
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export const SuggestPermissionsModal = ({ allStaff, onApply, onClose }: {
    allStaff: User[],
    onApply: (roles: Role[], permissions: Permission[]) => void,
    onClose: () => void,
}) => {
    const [jobTitle, setJobTitle] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [suggestion, setSuggestion] = useState<SuggestPermissionsOutput | null>(null);
    const [error, setError] = useState('');

    const handleSuggest = async () => {
        if (!jobTitle) {
            setError('Vui lòng nhập chức danh.');
            return;
        }
        setIsLoading(true);
        setError('');
        setSuggestion(null);
        try {
            const result = await suggestPermissions({ jobTitle, allStaff });
            setSuggestion(result);
        } catch (err: any) {
            setError('Đã có lỗi xảy ra khi gọi AI. Vui lòng thử lại.');
            console.error(err);
        }
        setIsLoading(false);
    };

    const handleApplyAndAdd = () => {
        if (suggestion) {
            onApply(suggestion.role, suggestion.permissions);
        }
    };

    return (
        <Modal title="AI Gợi ý Phân quyền" onClose={onClose}>
            <div className="space-y-4">
                <p className="text-sm text-gray-600">Nhập chức danh cho vị trí mới. AI sẽ phân tích dữ liệu nhân sự hiện tại để đề xuất vai trò và các quyền hạn phù hợp nhất.</p>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="VD: Trưởng phòng Marketing, Giáo viên IELTS..."
                        className="flex-grow p-2 border border-gray-300 rounded-md"
                    />
                    <button onClick={handleSuggest} disabled={isLoading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400">
                        {isLoading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                        Gợi ý
                    </button>
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}

                {suggestion && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg animate-fade-in-up space-y-4">
                        <h4 className="font-semibold text-lg text-green-800">Đề xuất từ AI</h4>
                        <div>
                            <p className="font-medium text-gray-700">Vai trò đề xuất:</p>
                            <div className="flex flex-wrap gap-2 mt-1">
                                {suggestion.role.map(r => (
                                    <span key={r} className="px-3 py-1 text-sm font-bold text-green-800 bg-green-200 rounded-full">{r}</span>
                                ))}
                            </div>
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Quyền bổ sung đề xuất:</p>
                            {suggestion.permissions.length > 0 ? (
                                <ul className="list-disc list-inside mt-1 space-y-1">
                                    {suggestion.permissions.map(p => (
                                        <li key={p} className="text-sm">{allPermissions.find(ap => ap.id === p)?.description || p}</li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-500 mt-1">Không có quyền bổ sung nào được đề xuất cho vai trò này.</p>
                            )}
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Lý do:</p>
                            <p className="text-sm text-gray-600 italic mt-1">"{suggestion.reasoning}"</p>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Đóng</button>
                <button
                    type="button"
                    onClick={handleApplyAndAdd}
                    disabled={!suggestion}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
                >
                    <UserPlus size={16} />
                    Áp dụng & Thêm nhân sự
                </button>
            </div>
        </Modal>
    )
};


export const RBACPage = ({ staff, currentUser, onUpdateUserRole, onInitiateCEOTransfer, onAddEmployee, onOpenAISuggest }: {
    staff: User[],
    currentUser: User | null,
    onUpdateUserRole: (userId: string, newRoles: Role[], newPermissions: Permission[]) => void,
    onInitiateCEOTransfer: (newCEO: User) => void
    onAddEmployee: () => void,
    onOpenAISuggest: () => void,
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleSaveChanges = (userId: string, newRoles: Role[], newPermissions: Permission[]) => {
        const userToUpdate = staff.find(u => u.id === userId);
        if (!userToUpdate) return;

        if (currentUser?.role.includes('CEO') && newRoles.includes('CEO') && userToUpdate.id !== currentUser.id) {
            onInitiateCEOTransfer(userToUpdate);
        } else {
            onUpdateUserRole(userId, newRoles, newPermissions);
        }
    };

    const filteredStaff = useMemo(() => {
        if (!staff) return [];
        return staff.filter(user =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.employeeId && user.employeeId.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [staff, searchTerm]);


    return (
        <Section title="Tài khoản & Phân quyền" icon={Shield} actions={
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Tìm nhân sự..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-300 outline-none w-52"
                    />
                </div>
                {hasPermissions(currentUser, ['EDIT_HR']) && (
                    <>
                        <button onClick={onOpenAISuggest} className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                            <Sparkles size={16} /> AI Gợi ý
                        </button>
                        <button onClick={onAddEmployee} className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold">
                            <UserPlus size={16} /> Thêm nhân sự
                        </button>
                    </>
                )}
            </div>
        }>
            <p className="text-sm text-gray-600 mb-6">Quản lý vai trò và các quyền hạn chi tiết cho từng nhân viên. Chỉ có CEO mới có thể thực hiện các thay đổi tại đây.</p>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700">
                    <thead className="bg-gray-100 text-xs text-gray-700 uppercase">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nhân sự</th>
                            <th scope="col" className="px-6 py-3">Vai trò</th>
                            <th scope="col" className="px-6 py-3">Quyền bổ sung</th>
                            <th scope="col" className="px-6 py-3 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStaff.map(user => {
                            const userRoles = Array.isArray(user.role) ? user.role : [user.role];
                            return (
                                <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <img src={user.profilePictureUrl} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                                            <div>
                                                <p className="font-semibold text-gray-900">{user.name}</p>
                                                <p className="text-xs text-gray-500 font-mono">{user.employeeId}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-wrap gap-1">
                                            {userRoles.map(r => (
                                                <span key={r} className="px-2 py-1 font-semibold text-xs rounded-full bg-green-100 text-green-800">{r}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-xs">
                                        {user.permissions && user.permissions.length > 0 ? (
                                            <span className="text-blue-600 font-medium">{user.permissions.length} quyền</span>
                                        ) : (
                                            <span className="text-gray-400">Không có</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {hasPermissions(currentUser, ['MANAGE_RBAC']) ? (
                                            <PermissionsManager user={user} currentUser={currentUser} onSaveChanges={handleSaveChanges} />
                                        ) : (
                                            <button disabled className="px-4 py-2 text-sm font-semibold text-white bg-gray-400 rounded-lg cursor-not-allowed">
                                                Không có quyền
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </Section>
    );
};
