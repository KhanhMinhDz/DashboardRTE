
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { User, Permission, Role, NavSection } from "./types";
import { rolePermissions } from "./rbac-config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const hasPermissions = (user: User | null, required?: Permission[]): boolean => {
  if (!user) return false;
  if (!required || required.length === 0) return true;

  const userPerms = new Set<Permission>();

  // Ensure user.role is an array and add permissions from all roles
  const userRoles = Array.isArray(user.role) ? user.role : [user.role];
  userRoles.forEach(role => {
    (rolePermissions[role] || []).forEach(p => userPerms.add(p));
  });

  // Add individually-assigned permissions
  if (Array.isArray(user.permissions)) {
    user.permissions.forEach((p) => userPerms.add(p));
  }
  
  // Check if the user has ALL of the required permissions.
  return required.every((p) => userPerms.has(p));
};


export const inAllowedRoles = (user: User | null, allowed?: Role[]) => {
  if (!user) return false;
  if (!allowed || allowed.length === 0) return true;

  // Ensure user.role is an array before calling .some()
  const userRoles = Array.isArray(user.role) ? user.role : [user.role];

  // Check if any of the user's roles are in the allowed list
  return userRoles.some(role => allowed.includes(role));
};

export const filterSectionsForUser = (user: User | null, data: NavSection[]): NavSection[] => {
  if (!user) return [];
  return data
    .filter((sec) => inAllowedRoles(user, sec.roles))
    .map((sec) => {
      const filteredItems = (sec.items || []).filter(item => hasPermissions(user, item.permissions));
      return {
        ...sec,
        items: filteredItems,
      };
    })
    .filter((sec) => sec.items.length > 0);
};

export const ScheduleParser = {
    dayMap: { 'T2': 1, 'T3': 2, 'T4': 3, 'T5': 4, 'T6': 5, 'T7': 6, 'CN': 0 } as Record<string, number>,
    
    parseTimeRange(timeString: string) {
        const match = timeString.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
        if (!match) return null;
        const [, startHour, startMin, endHour, endMin] = match.map(Number);
        if (isNaN(startHour) || isNaN(startMin) || isNaN(endHour) || isNaN(endMin)) return null;
        return {
            start: startHour * 60 + startMin,
            end: endHour * 60 + endMin
        };
    },

    parse(scheduleString: string) {
        if (!scheduleString) return null;
        const parts = scheduleString.split(',');
        const dayPart = parts.slice(0, -1).join(',').trim() || parts[0].trim();
        const timePart = parts.length > 1 ? parts[parts.length - 1].trim() : '';

        const timeRange = this.parseTimeRange(timePart);
        if (!timeRange) return null;
        
        const days = new Set<number>();
        const dayTokens = dayPart.match(/T[2-7]|CN/g) || [];
        dayTokens.forEach(token => {
            if (this.dayMap[token] !== undefined) {
                days.add(this.dayMap[token]);
            }
        });

        if (days.size === 0) return null;

        return {
            days: Array.from(days),
            timeRange: timeRange
        };
    }
};
