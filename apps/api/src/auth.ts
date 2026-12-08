
import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from './prisma';

const router = Router();

const roles = ['CUSTOMER', 'SELLER', 'WAREHOUSE', 'SUPPORT', 'ADMIN'] as const;
type UserRole = typeof roles[number];

declare global {
  namespace Express {
    interface Request {
      authUser?: {
        id: string;
        role: UserRole;
      };
    }
  }
}

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters');
  }
  return secret;
}

const cookieName = 'marketsphere_token';

function setAuthCookie(res: Response, token: string) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

function clearAuthCookie(res: Response) {
  res.clearCookie(cookieName, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

function readToken(req: Request): string | undefined {
  const cookieHeader = req.headers.cookie || '';

  const cookie = cookieHeader
    .split(';')
    .map(part => part.trim())
    .find(part => part.startsWith(`${cookieName}=`));

  if (cookie) {
    return decodeURIComponent(cookie.slice(cookieName.length + 1));
  }

  const authorization = req.headers.authorization;

  if (authorization?.startsWith('Bearer ')) {
    return authorization.slice(7);
  }

  return undefined;
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = readToken(req);

    if (!token) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required'
        }
      });
    }

    const payload = jwt.verify(token, getSecret()) as JwtPayload;

    if (typeof payload.sub !== 'string') {
      clearAuthCookie(res);

      return res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid authentication token'
        }
      });
    }

    // Always verify the user's current role from the database.
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        role: true
      }
    });

    if (!user || !roles.includes(user.role as UserRole)) {
      clearAuthCookie(res);

      return res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Account not found or invalid'
        }
      });
    }

    req.authUser = {
      id: user.id,
      role: user.role as UserRole
    };

    return next();

  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError
    ) {
      clearAuthCookie(res);

      return res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired authentication token'
        }
      });
    }

    console.error('Authentication middleware error:', error);

    return res.status(500).json({
      error: {
        code: 'AUTHENTICATION_FAILED',
        message: 'Could not verify account'
      }
    });
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required'
        }
      });
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'You do not have permission for this action'
        }
      });
    }

    return next();
  };
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'AUTH_RATE_LIMIT',
      message: 'Too many authentication attempts. Try again later.'
    }
  }
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(72),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(72),
});

router.post('/register', authLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Provide a valid name, email and password (at least 10 characters).'
      }
    });
  }

  try {
    const secret = getSecret();
    const email = parsed.data.email.toLowerCase();
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        role: 'CUSTOMER',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    const token = jwt.sign(
      { role: user.role },
      secret,
      {
        subject: user.id,
        expiresIn: (process.env.JWT_EXPIRES_IN || '15m') as SignOptions['expiresIn'],
      }
    );

    setAuthCookie(res, token);

    return res.status(201).json({
      data: { user }
    });

  } catch (error: any) {
    if (error?.code === 'P2002') {
      return res.status(409).json({
        error: {
          code: 'EMAIL_EXISTS',
          message: 'An account with this email already exists'
        }
      });
    }

    console.error('[REGISTER_ERROR]', {
      name: error?.name,
      code: error?.code,
      message: String(error?.message ?? 'Unknown error').replace(/postgres(?:ql)?:\/\/[^\s]+/gi, '[DATABASE_URL_REDACTED]')
    });

    return res.status(500).json({
      error: {
        code: 'REGISTRATION_FAILED',
        message: 'Could not create account'
      }
    });
  }
});

router.post('/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Provide a valid email and password'
      }
    });
  }

  try {
    const secret = getSecret();

    const user = await prisma.user.findUnique({
      where: {
        email: parsed.data.email.toLowerCase()
      },
    });

    const valid = user
      ? await bcrypt.compare(parsed.data.password, user.passwordHash)
      : false;

    if (!user || !valid) {
      return res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email or password is incorrect'
        }
      });
    }

    const token = jwt.sign(
      { role: user.role },
      secret,
      {
        subject: user.id,
        expiresIn: (process.env.JWT_EXPIRES_IN || '15m') as SignOptions['expiresIn'],
      }
    );

    setAuthCookie(res, token);

    return res.json({
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        }
      }
    });

  } catch {
    return res.status(500).json({
      error: {
        code: 'LOGIN_FAILED',
        message: 'Could not sign in'
      }
    });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.authUser!.id
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      clearAuthCookie(res);

      return res.status(401).json({
        error: {
          code: 'USER_NOT_FOUND',
          message: 'Account no longer exists'
        }
      });
    }

    return res.json({
      data: { user }
    });

  } catch {
    return res.status(500).json({
      error: {
        code: 'AUTH_LOOKUP_FAILED',
        message: 'Could not load account'
      }
    });
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);

  return res.json({
    data: {
      message: 'Signed out successfully'
    }
  });
});

export default router;
