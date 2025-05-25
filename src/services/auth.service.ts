import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt';
import { AuthResponseDto, LoginDto, RegisterDto, TokenDto, UserDto } from '../dtos/auth.dto';
import * as userService from './user.service';
import { toUserDto } from '../mappers/auth.mapper';
import { User } from '@prisma/client';

export const register = async (userData: RegisterDto): Promise<UserDto> => {
  const { email, role, studentId } = userData;
  
  // Validations
  if (!email.endsWith('iyte.edu.tr')) {
    throw new Error('Only iyte.edu.tr email addresses are allowed');
  }
  
  // For STUDENT role, studentId is required
  if (role === 'STUDENT' && !studentId) {
    throw new Error('Student ID is required for student registration');
  }
  
  const { allowed, advisorEmail } = await userService.isUserAllowed(email, role, studentId);
  if (!allowed) {
    if (role === 'STUDENT') {
      throw new Error('User is not in the allowed list, role does not match, or student ID does not match');
    } else {
      throw new Error('User is not in the allowed list or role does not match');
    }
  }
  
  const existingUser = await userService.findUserByEmail(email);
  if (existingUser) {
    throw new Error('User already exists');
  }

  // Create user with advisor relationship
  const user = await userService.createUser({ ...userData, advisorEmail });

  return toUserDto(user);
};

export const login = async (loginData: LoginDto): Promise<AuthResponseDto> => {
  const { email, password } = loginData;
  
  // Find user
  const user = await userService.findUserByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }
  
  // Validate password
  const isPasswordValid = await userService.validatePassword(user, password);
  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }
  
  // Generate token
  const token = generateToken(user);
  
  return {
    user: toUserDto(user),
    token,
  };
};

const generateToken = (user: User): TokenDto => {
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };
  
  const token = jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  });
  
  return {
    token,
    expiresIn: jwtConfig.expiresIn,
  };
};