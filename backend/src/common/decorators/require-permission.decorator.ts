import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'require_permission';

export type PermissionAction = 'view' | 'add' | 'edit' | 'delete';

export interface RequiredPermission {
  section: string;
  action: PermissionAction;
  selfBodyField?: string;
}

// Ties an endpoint to a Route "section" (matches Route.title, e.g. 'Users',
// 'Staff') and the action a staff member's Designation must have enabled for
// that section. Super admins bypass this check entirely. Endpoints without
// this decorator are unaffected (existing @Roles/@Public behavior only).
// selfBodyField names a body field holding an admin ID: when it is the caller's
// own ID the permission is not needed (e.g. changing your own password).
export const RequirePermission = (
  section: string,
  action: PermissionAction = 'view',
  selfBodyField?: string,
) => SetMetadata(PERMISSION_KEY, { section, action, selfBodyField } as RequiredPermission);
