export interface RegisterDto {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }
  
  export interface LoginDto {
    email: string;
    password: string;
  }
  
  export interface UserDto {
    email: string;
    firstName?: string;
    lastName?: string;
    isVerified: boolean;
  }
  
  export interface TokenDto {
    token: string;
    expiresIn: number;
  }
  
  export interface AuthResponseDto {
    user: UserDto;
    token: TokenDto;
  }