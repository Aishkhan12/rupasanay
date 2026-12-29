import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'require_permission';

export type PermissionAction = 'view' | 'add' | 'edit' | 'delete';

export interface RequiredPermission {
  section: string;
  action: PermissionAction;
}

// Ties an endpoint to a Route "section" (matches Route.title, e.g. 'Users',
// 'Staff') and the action a staff member's Designation must have enabled for
// that section. Super admins bypass this check entirely. Endpoints without
// this decorator are unaffected (existing @Roles/@Public behavior only).
export const RequirePermission = (section: string, action: PermissionAction = 'view') =>
  SetMetadata(PERMISSION_KEY, { section, action } as RequiredPermission);
