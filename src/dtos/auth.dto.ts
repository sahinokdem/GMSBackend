import { Role } from '@prisma/client';

export interface RegisterDto {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role: Role;
    studentId?: string;
  }
  
  export interface LoginDto {
    email: string;
    password: string;
  }
  
  export interface UserDto {
    email: string;
    firstName?: string;
    lastName?: string;
    role: Role;
  }
  
  export interface TokenDto {
    token: string;
    expiresIn: number;
  }
  
  export interface AuthResponseDto {
    user: UserDto;
    token: TokenDto;
  }