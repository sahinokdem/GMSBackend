import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt';
import { AuthResponseDto, LoginDto, RegisterDto, TokenDto, UserDto } from '../dtos/auth.dto';
import * as userService from './user.service';
import * as emailService from './email.service';
import { toUserDto } from '../mappers/auth.mapper';
import { User } from '@prisma/client';

export const register = async (userData: RegisterDto): Promise<UserDto> => {
  const { email } = userData;
  
  // Validations
  if (!email.endsWith('.iyte.edu.tr')) {
    throw new Error('Only .iyte.edu.tr email addresses are allowed');
  }
  
  const isAllowed = await userService.isUserAllowed(email);
  if (!isAllowed) {
    throw new Error('User is not in the allowed list');
  }
  
  const existingUser = await userService.findUserByEmail(email);
  if (existingUser && existingUser.isVerified) {
    throw new Error('User already exists');
  }

  // Create user
  const user = await userService.createUser(userData);
  
  //await emailService.sendVerificationEmail(user.email, user.verificationToken as string);
  
  return toUserDto(user);
};

export const verifyEmail = async (token: string): Promise<UserDto | null> => {
  const user = await userService.verifyUser(token);
  
  if (!user) {
    return null;
  }
  
  return toUserDto(user);
};

export const login = async (loginData: LoginDto): Promise<AuthResponseDto> => {
  const { email, password } = loginData;
  
  // Find user
  const user = await userService.findUserByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }
  
  // Check if user is verified
  //if (!user.isVerified) {
  //  throw new Error('Please verify your email before logging in');
  //}
  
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
  };
  
  const token = jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  });
  
  return {
    token,
    expiresIn: jwtConfig.expiresIn,
  };
};