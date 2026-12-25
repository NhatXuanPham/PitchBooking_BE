import { z } from 'zod';
import type { UserResponse } from '../../../users/application/dtos/user.response.js';

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(5, 'Username must be at least 5 characters')
    .max(50, 'Username must be at most 50 characters')
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      'Username may only contain letters, numbers, underscores, dots, and hyphens',
    ),
  email: z.string().trim().email('Invalid email address').max(255),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Username or email is required')
    .max(255),
  password: z.string().min(1, 'Password is required').max(128),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const refreshTokenSchema = z.object({
  refreshToken: z.string().trim().min(1, 'Refresh token is required'),
});

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

export interface TokenPairResponse {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
}

export interface AuthTokensResponse extends TokenPairResponse {
  user: UserResponse;
}

export interface RefreshHttpResponse {
  expiresIn: number;
}

export interface LoginHttpResponse extends RefreshHttpResponse {
  user: UserResponse;
}
