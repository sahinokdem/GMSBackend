import { User } from '@prisma/client';
import { UserDto } from '../dtos/auth.dto';

export const toUserDto = (user: User): UserDto => ({
  email: user.email,
  firstName: user.firstName || undefined,
  lastName: user.lastName || undefined,
  isVerified: user.isVerified,
});