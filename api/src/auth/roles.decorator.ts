import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';
// attaches required roles to a route as metadata
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);