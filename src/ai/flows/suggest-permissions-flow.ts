'use server';
/**
 * @fileOverview An AI agent that suggests roles and permissions for new employees.
 *
 * - suggestPermissions - A function that handles the suggestion logic.
 * - SuggestPermissionsInput - The input type for the flow.
 * - SuggestPermissionsOutput - The return type for the flow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { Role, Permission, User } from '@/lib/types';
import { rolePermissions, allPermissions } from '@/lib/rbac-config';

// Define Zod schemas that match the TypeScript types
const RoleSchema = z.enum(["CEO", "HR", "ACADEMIC", "ADMISSIONS", "FINANCE", "MARKETING", "TEACHER", "TA", "RECEPTIONIST"]);
const PermissionSchema = z.enum(["VIEW_DASHBOARD", "CONFIG_SYSTEM", "MANAGE_RBAC", "VIEW_REPORTS_ALL", "VIEW_HR", "EDIT_HR", "DELETE_EMPLOYEE", "APPROVE_LEAVE", "VIEW_ATTENDANCE", "EDIT_ATTENDANCE", "EVALUATE_KPIS", "VIEW_PAYROLL", "RUN_PAYROLL", "VIEW_ACADEMICS", "VIEW_ALL_COURSES", "EDIT_CLASS", "MANAGE_STUDENTS", "TAKE_ATTENDANCE", "VIEW_TEACHING_LOGS", "VIEW_QA", "VIEW_CRM", "EDIT_CRM", "VIEW_MARKETING", "MANAGE_VOUCHERS", "MANAGE_CAMPAIGNS", "ISSUE_INVOICES", "MANAGE_EXPENSES", "VIEW_FIN_REPORTS", "VIEW_SELF_PAYSLIP", "MANAGE_FRONT_DESK", "MANAGE_HR_DEPT", "MANAGE_ACADEMIC_DEPT", "MANAGE_ADMISSIONS_DEPT", "MANAGE_FINANCE_DEPT", "MANAGE_MARKETING_DEPT", "MANAGE_ALL_STAFF"]);

const UserSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  name: z.string(),
  role: z.array(RoleSchema),
  position: z.string(),
  email: z.string(),
  phone: z.string(),
  startDate: z.string(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  dob: z.string(),
  gender: z.enum(['Nam', 'Nữ', 'Khác']),
  bankAccountNumber: z.string(),
  bankName: z.string(),
  profilePictureUrl: z.string(),
  profileFileUrl: z.string(),
  hourlyRate: z.number().optional(),
  baseSalary: z.number().optional(),
  permissions: z.array(PermissionSchema),
  individualKpis: z.any().optional(), // Simplified for this context
});

const SuggestPermissionsInputSchema = z.object({
  jobTitle: z.string().describe('The job title of the new employee.'),
  allStaff: z.array(UserSchema).describe('A list of all current staff members for context.'),
});
export type SuggestPermissionsInput = z.infer<typeof SuggestPermissionsInputSchema>;

const SuggestPermissionsOutputSchema = z.object({
  role: z.array(RoleSchema).describe('A list of the most appropriate roles for this job title. Even if only one, it must be in an array.'),
  permissions: z.array(PermissionSchema).describe('A list of suggested additional permissions, excluding those already granted by the role.'),
  reasoning: z.string().describe('A brief explanation for the suggestion.'),
});
export type SuggestPermissionsOutput = z.infer<typeof SuggestPermissionsOutputSchema>;

export async function suggestPermissions(input: SuggestPermissionsInput): Promise<SuggestPermissionsOutput> {
  return suggestPermissionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestPermissionsPrompt',
  input: {schema: SuggestPermissionsInputSchema},
  output: {schema: SuggestPermissionsOutputSchema},
  prompt: `You are an expert HR consultant for an education center in Vietnam. Your task is to suggest system roles and additional permissions for a new employee based on their job title.

  Analyze the provided job title: "{{jobTitle}}".

  Use the following list of all current staff members as context to understand how similar positions are configured:
  {{#each allStaff}}
  - Name: {{name}}, Position: {{position}}, Roles: {{#if role}}{{join role ", "}}{{else}}None{{/if}}, Extra Permissions: {{#if permissions}}{{join permissions ", "}}{{else}}None{{/if}}
  {{/each}}
  
  Here are the available roles: ${Object.keys(rolePermissions).join(', ')}.
  Here are all possible additional permissions: ${allPermissions.map(p => `${p.id} (${p.description})`).join(', ')}.

  Based on the job title and the context from existing staff:
  1.  Determine the most suitable 'role'. This MUST be an array, even if there's only one. You can suggest up to two roles if appropriate. Choose only from the available roles.
  2.  Identify any 'permissions' that this position typically requires, which are NOT already included in the base role's permissions. Do not suggest permissions that are already part of the base role.
  3.  Provide a short 'reasoning' in Vietnamese for your suggestion.

  Return the result in a structured JSON format.`,
});

const suggestPermissionsFlow = ai.defineFlow(
  {
    name: 'suggestPermissionsFlow',
    inputSchema: SuggestPermissionsInputSchema,
    outputSchema: SuggestPermissionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
        throw new Error("AI failed to generate a suggestion.");
    }
    return output;
  }
);
