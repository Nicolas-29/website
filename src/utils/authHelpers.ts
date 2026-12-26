export type AuthProvider = 'email' | 'google' | 'github' | 'apple' | 'x';

export type AuthView =
  | 'login'
  | 'signup'
  | 'verify-email'
  | 'forgot-password'
  | 'reset-code'
  | 'new-password'
  | 'reset-success'
  | 'two-factor'
  | 'social-auth';

export interface LocalUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  provider: AuthProvider;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  provider: AuthProvider;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  rememberMe: boolean;
  signedInAt: string;
}

export interface PasswordRules {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  rules: PasswordRules;
}

export interface ValidationResult<T extends Record<string, string | undefined>> {
  valid: boolean;
  errors: T;
}

export interface SocialProfileOption {
  name: string;
  email: string;
  handle: string;
}

export const SOCIAL_PROVIDER_META: Record<
  Exclude<AuthProvider, 'email'>,
  { name: string; label: string; description: string }
> = {
  google: {
    name: 'Google',
    label: 'Continuar com Google',
    description: 'Selecione uma conta Google para autenticar localmente.',
  },
  github: {
    name: 'GitHub',
    label: 'Continuar com GitHub',
    description: 'Conecte um perfil GitHub neste fluxo demonstrativo.',
  },
  apple: {
    name: 'Apple',
    label: 'Continuar com Apple',
    description: 'Use seu ID Apple para acessar sua conta.',
  },
  x: {
    name: 'X',
    label: 'Continuar com X',
    description: 'Entre com seu perfil do X nesta demonstração front-end.',
  },
};

export const DEMO_SOCIAL_PROFILES: Record<
  Exclude<AuthProvider, 'email'>,
  SocialProfileOption[]
> = {
  google: [
    {
      name: 'Nicolas Cardoso',
      email: 'nicolas.cardoso@gmail.com',
      handle: 'Conta pessoal',
    },
    {
      name: 'Equipe Produto',
      email: 'produto@estudio.example',
      handle: 'Workspace',
    },
  ],
  github: [
    {
      name: 'Nicolas Dev',
      email: 'nicolas@github.example',
      handle: '@nicolasdev',
    },
  ],
  apple: [
    {
      name: 'Nicolas Cardoso',
      email: 'nicolas@icloud.example',
      handle: 'ID Apple',
    },
  ],
  x: [
    {
      name: 'Nicolas C.',
      email: 'nicolas@x.example',
      handle: '@nicolas_design',
    },
  ],
};

/**
 * Lightweight deterministic encoding strictly for front-end demo state
 * in localStorage. Real production auth must always hash passwords server-side
 * with Argon2/bcrypt/scrypt.
 */
export function encodeDemoPassword(password: string): string {
  const normalized = password.trim();
  let h1 = 0xdeadbeef ^ normalized.length;
  let h2 = 0x41c6ce57 ^ normalized.length;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `demo_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export function getInitialDemoUsers(): LocalUserRecord[] {
  return [
    {
      id: 'usr_demo_01',
      name: 'Demo CineArco',
      email: 'demo@cinearco.example',
      passwordHash: encodeDemoPassword('CineArco@2026'),
      provider: 'email',
      emailVerified: true,
      twoFactorEnabled: false,
      createdAt: '2026-01-15T10:00:00.000Z',
    },
  ];
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | undefined {
  const trimmed = normalizeEmail(email);
  if (!trimmed) return 'Informe seu endereço de e-mail.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return 'Informe um e-mail válido.';
  }
  return undefined;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const rules: PasswordRules = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return { score: 0, label: 'Digite uma senha', rules };
  }

  let passed = 0;
  if (rules.minLength) passed += 1;
  if (rules.hasUpper && rules.hasLower) passed += 1;
  if (rules.hasNumber) passed += 1;
  if (rules.hasSymbol) passed += 1;

  if (password.length < 6) {
    return { score: 1, label: 'Muito fraca', rules };
  }

  const clamped = Math.min(4, Math.max(1, passed)) as 1 | 2 | 3 | 4;
  const labels: Record<1 | 2 | 3 | 4, string> = {
    1: 'Fraca',
    2: 'Razoável',
    3: 'Boa',
    4: 'Forte',
  };

  return { score: clamped, label: labels[clamped], rules };
}

export function validateLoginForm(
  email: string,
  password: string,
): ValidationResult<{ email?: string; password?: string }> {
  const errors: { email?: string; password?: string } = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!password.trim()) {
    errors.password = 'Informe sua senha.';
  } else if (password.trim().length < 6) {
    errors.password = 'A senha deve ter pelo menos 6 caracteres.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateSignupForm(input: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}): ValidationResult<{
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  acceptTerms?: string;
}> {
  const errors: {
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    acceptTerms?: string;
  } = {};

  const trimmedName = input.name.trim();
  if (!trimmedName) {
    errors.name = 'Informe seu nome completo.';
  } else if (trimmedName.length < 2) {
    errors.name = 'O nome deve ter pelo menos 2 caracteres.';
  }

  const emailError = validateEmail(input.email);
  if (emailError) errors.email = emailError;

  const strength = evaluatePasswordStrength(input.password);
  if (!input.password) {
    errors.password = 'Crie uma senha para sua conta.';
  } else if (!strength.rules.minLength) {
    errors.password = 'Use pelo menos 8 caracteres.';
  } else if (strength.score < 2) {
    errors.password = 'Adicione letras maiúsculas, números ou símbolos.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirme sua senha.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'As senhas não coincidem.';
  }

  if (!input.acceptTerms) {
    errors.acceptTerms = 'Aceite os termos de uso para continuar.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResetPasswordForm(
  password: string,
  confirmPassword: string,
): ValidationResult<{ password?: string; confirmPassword?: string }> {
  const errors: { password?: string; confirmPassword?: string } = {};
  const strength = evaluatePasswordStrength(password);

  if (!password) {
    errors.password = 'Informe a nova senha.';
  } else if (!strength.rules.minLength) {
    errors.password = 'Use pelo menos 8 caracteres.';
  } else if (strength.score < 2) {
    errors.password = 'Adicione letras maiúsculas, números ou símbolos.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Confirme a nova senha.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'As senhas não coincidem.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function normalizeOtpInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

export function generateVerificationCode(randomFn: () => number = Math.random): string {
  const num = Math.floor(100000 + randomFn() * 900000);
  return String(num).slice(0, 6);
}

export function validateOtpCode(
  entered: string,
  expected: string,
): { valid: boolean; error?: string } {
  const cleanEntered = normalizeOtpInput(entered);
  if (cleanEntered.length < 6) {
    return { valid: false, error: 'Digite os 6 dígitos do código.' };
  }
  if (cleanEntered !== normalizeOtpInput(expected)) {
    return { valid: false, error: 'Código inválido. Verifique e tente novamente.' };
  }
  return { valid: true };
}

export function findUserByEmail(
  users: LocalUserRecord[],
  email: string,
): LocalUserRecord | undefined {
  const target = normalizeEmail(email);
  return users.find((user) => normalizeEmail(user.email) === target);
}

export function registerLocalUser(
  users: LocalUserRecord[],
  input: {
    name: string;
    email: string;
    password: string;
    provider?: AuthProvider;
    emailVerified?: boolean;
  },
): { ok: true; user: LocalUserRecord; users: LocalUserRecord[] } | { ok: false; error: string } {
  const existing = findUserByEmail(users, input.email);
  if (existing) {
    return { ok: false, error: 'Já existe uma conta cadastrada com este e-mail.' };
  }

  const user: LocalUserRecord = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    email: normalizeEmail(input.email),
    passwordHash: encodeDemoPassword(input.password),
    provider: input.provider ?? 'email',
    emailVerified: input.emailVerified ?? false,
    twoFactorEnabled: false,
    createdAt: new Date().toISOString(),
  };

  return { ok: true, user, users: [...users, user] };
}

export function verifyLocalCredentials(
  users: LocalUserRecord[],
  email: string,
  password: string,
): { ok: true; user: LocalUserRecord } | { ok: false; error: string } {
  const user = findUserByEmail(users, email);
  if (!user) {
    return { ok: false, error: 'E-mail ou senha incorretos.' };
  }
  if (user.provider !== 'email' && !user.passwordHash) {
    return {
      ok: false,
      error: `Esta conta foi criada via ${SOCIAL_PROVIDER_META[user.provider].name}. Use o botão correspondente.`,
    };
  }
  if (user.passwordHash !== encodeDemoPassword(password)) {
    return { ok: false, error: 'E-mail ou senha incorretos.' };
  }
  return { ok: true, user };
}

export function updateUserPassword(
  users: LocalUserRecord[],
  email: string,
  newPassword: string,
): LocalUserRecord[] {
  const target = normalizeEmail(email);
  const hash = encodeDemoPassword(newPassword);
  return users.map((user) =>
    normalizeEmail(user.email) === target
      ? { ...user, passwordHash: hash }
      : user,
  );
}

export function upsertSocialUser(
  users: LocalUserRecord[],
  provider: Exclude<AuthProvider, 'email'>,
  profile: { name: string; email: string },
): { user: LocalUserRecord; users: LocalUserRecord[] } {
  const existing = findUserByEmail(users, profile.email);
  if (existing) {
    const updated: LocalUserRecord = {
      ...existing,
      emailVerified: true,
    };
    return {
      user: updated,
      users: users.map((u) => (u.id === existing.id ? updated : u)),
    };
  }

  const user: LocalUserRecord = {
    id: `usr_${provider}_${Date.now()}`,
    name: profile.name.trim(),
    email: normalizeEmail(profile.email),
    passwordHash: '',
    provider,
    emailVerified: true,
    twoFactorEnabled: false,
    createdAt: new Date().toISOString(),
  };

  return { user, users: [...users, user] };
}

export function createSessionFromUser(
  user: LocalUserRecord,
  rememberMe: boolean,
): AuthSession {
  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    provider: user.provider,
    emailVerified: user.emailVerified,
    twoFactorEnabled: user.twoFactorEnabled,
    rememberMe,
    signedInAt: new Date().toISOString(),
  };
}

export function getProviderLabel(provider: AuthProvider): string {
  if (provider === 'email') return 'E-mail e senha';
  return SOCIAL_PROVIDER_META[provider].name;
}
