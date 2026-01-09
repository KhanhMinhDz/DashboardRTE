

"use client";
import React, { useMemo, useState } from 'react';
import { ChevronsLeft, ChevronsRight, LogOut, Dot, ChevronDown } from "lucide-react";
import { User, NavSection, NavItem } from '@/lib/types';
import { sections } from '@/lib/rbac-config';
import { filterSectionsForUser } from '@/lib/utils';
import { useAuth } from '@/firebase';

export const Sidebar = ({ user, isCollapsed, onToggleCollapse, activeSectionKey, onSelectSection, activeSubPageHref, onSelectSubPage }: {
    user: User | null;
    isCollapsed: boolean;
    onToggleCollapse: () => void;
    activeSectionKey: string;
    onSelectSection: (key: string) => void;
    activeSubPageHref: string;
    onSelectSubPage: (href: string) => void;
}) => {
    const auth = useAuth();
    const navData = useMemo(() => filterSectionsForUser(user, sections), [user]);
    const [openSubMenus, setOpenSubMenus] = useState<Record<string, boolean>>({});

    const handleLogout = () => {
        if (auth) {
            auth.signOut();
        }
    };

    const handleToggleSubMenu = (itemHref: string) => {
        setOpenSubMenus(prev => ({ ...prev, [itemHref]: !prev[itemHref] }));
    }

    const renderNavItem = (item: NavItem, isSubItem = false) => {
        const hasChildren = (item.children?.length ?? 0) > 0;
        const isSubMenuOpen = hasChildren && openSubMenus[item.href];
        const isActive = activeSubPageHref === item.href || (item.children?.some(child => child.href === activeSubPageHref) ?? false);

        if (hasChildren) {
            return (
                <div key={item.href}>
                    <button
                        onClick={() => handleToggleSubMenu(item.href)}
                        className={`w-full flex items-center justify-between p-2 rounded-md text-left text-sm transition-colors ${isActive ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <span className="w-5 h-5">{item.icon && <item.icon size={isSubItem ? 16 : 20} />}</span>
                            <span>{item.label}</span>
                        </div>
                        <ChevronDown size={16} className={`transition-transform ${isSubMenuOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isSubMenuOpen && (
                        <div className="pt-2 pl-6 space-y-1">
                            {item.children?.map(child => renderNavItem(child, true))}
                        </div>
                    )}
                </div>
            )
        }

        return (
            <button
                key={item.href}
                onClick={() => onSelectSubPage(item.href)}
                className={`w-full flex items-center gap-3 p-2 rounded-md text-left text-sm transition-colors ${activeSubPageHref === item.href
                        ? 'bg-gray-700 text-white'
                        : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                    } ${isSubItem ? 'pl-5' : ''}`}
            >
                <Dot size={isSubItem ? 24 : 20} className={isSubItem ? '-ml-2' : ''} />
                <span>{item.label}</span>
            </button>
        );
    }

    return (
        <aside className={`sticky top-0 h-screen flex flex-col bg-gray-800 text-gray-200 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-72'}`}>
            <div className="flex items-center justify-between p-4 border-b border-gray-700 h-[68px] flex-shrink-0">
                {!isCollapsed && <h1 className="text-xl font-bold text-white whitespace-nowrap">RTE Dashboard</h1>}
                <button onClick={onToggleCollapse} className="p-2 rounded-lg hover:bg-gray-700">
                    {isCollapsed ? <ChevronsRight size={20} /> : <ChevronsLeft size={20} />}
                </button>
            </div>
            <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
                {navData.map((section: NavSection) => {
                    const isActiveSection = section.key === activeSectionKey;
                    const Icon = section.items[0]?.icon as React.ElementType;
                    return (
                        <div key={section.key}>
                            <button
                                onClick={() => onSelectSection(section.key)}
                                title={isCollapsed ? section.title : ''}
                                className={`w-full flex items-center gap-4 p-3 rounded-lg transition-colors ${isActiveSection ? 'bg-[#16c94f] text-white' : 'hover:bg-gray-700'} ${isCollapsed ? 'justify-center' : ''}`}
                            >
                                <span className="w-5 h-5">{Icon && <Icon size={20} />}</span>
                                {!isCollapsed && <span className="font-medium text-sm">{section.title}</span>}
                            </button>
                            {isActiveSection && !isCollapsed && section.items.length > 0 && (
                                <div className="py-2 pl-4 pr-2 space-y-1">
                                    {section.items.map(item => renderNavItem(item))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>
            <div className="border-t border-gray-700 p-2 flex-shrink-0">
                <button
                    onClick={handleLogout}
                    title={isCollapsed ? 'Đăng xuất' : ''}
                    className={`w-full flex items-center gap-4 p-3 rounded-lg text-red-400 hover:bg-red-900/50 hover:text-red-300 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
                >
                    <LogOut size={20} />
                    {!isCollapsed && <span className="font-medium text-sm">Đăng xuất</span>}
                </button>
            </div>
        </aside>
    );
};
