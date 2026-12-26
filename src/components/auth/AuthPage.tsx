import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  DEMO_SOCIAL_PROFILES,
  SOCIAL_PROVIDER_META,
  createSessionFromUser,
  findUserByEmail,
  generateVerificationCode,
  normalizeEmail,
  registerLocalUser,
  updateUserPassword,
  upsertSocialUser,
  validateEmail,
  validateLoginForm,
  validateOtpCode,
  validateResetPasswordForm,
  validateSignupForm,
  verifyLocalCredentials,
  type AuthProvider,
  type AuthSession,
  type AuthView,
  type LocalUserRecord,
} from '../../utils/authHelpers';
import { BRAND_LOGO } from '../../data/menus';
import AuthShowcasePanel from './AuthShowcasePanel';
import OtpInput from './OtpInput';
import PasswordStrengthMeter from './PasswordStrengthMeter';
import SocialIcon from './SocialIcons';

interface AuthPageProps {
  initialView?: 'login' | 'signup';
  users: LocalUserRecord[];
  onUsersChange: (users: LocalUserRecord[]) => void;
  onAuthenticated: (session: AuthSession) => void;
  onBack: () => void;
}

const SOCIAL_PROVIDERS: Array<Exclude<AuthProvider, 'email'>> = [
  'google',
  'github',
  'apple',
  'x',
];

const RESEND_SECONDS = 30;

export default function AuthPage({
  initialView = 'login',
  users,
  onUsersChange,
  onAuthenticated,
  onBack,
}: AuthPageProps) {
  const [view, setView] = useState<AuthView>(initialView);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirm, setShowSignupConfirm] = useState(false);

  // Field validation errors
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  // Verification / Reset / 2FA state
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingUser, setPendingUser] = useState<LocalUserRecord | null>(null);
  const [pendingSignupDraft, setPendingSignupDraft] = useState<{
    name: string;
    email: string;
    password: string;
  } | null>(null);
  const [otpExpected, setOtpExpected] = useState('');
  const [otpEntered, setOtpEntered] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  // New password state
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Social flow state
  const [activeSocial, setActiveSocial] =
    useState<Exclude<AuthProvider, 'email'>>('google');
  const [customSocialEmail, setCustomSocialEmail] = useState('');
  const [customSocialName, setCustomSocialName] = useState('');

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const clearFeedback = () => {
    setErrors({});
    setFormError(null);
    setInfoNotice(null);
  };

  const switchView = (next: AuthView) => {
    clearFeedback();
    setView(next);
  };

  const simulateLatency = (ms = 420) =>
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, ms);
    });

  const startOtpStep = (nextView: 'verify-email' | 'reset-code' | 'two-factor', email: string) => {
    const code = generateVerificationCode();
    setPendingEmail(email);
    setOtpExpected(code);
    setOtpEntered('');
    setResendTimer(RESEND_SECONDS);
    switchView(nextView);
  };

  const handleResendCode = () => {
    if (resendTimer > 0) return;
    const nextCode = generateVerificationCode();
    setOtpExpected(nextCode);
    setOtpEntered('');
    setResendTimer(RESEND_SECONDS);
    setFormError(null);
    setInfoNotice('Um novo código demonstrativo foi gerado.');
  };

  const handleLoginSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const validation = validateLoginForm(loginEmail, loginPassword);
    setErrors(validation.errors);
    if (!validation.valid) return;

    setIsSubmitting(true);
    await simulateLatency();
    const check = verifyLocalCredentials(users, loginEmail, loginPassword);
    setIsSubmitting(false);

    if (!check.ok) {
      setFormError(check.error);
      return;
    }

    if (check.user.twoFactorEnabled) {
      setPendingUser(check.user);
      startOtpStep('two-factor', check.user.email);
      return;
    }

    onAuthenticated(createSessionFromUser(check.user, rememberMe));
  };

  const handleSignupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const validation = validateSignupForm({
      name: signupName,
      email: signupEmail,
      password: signupPassword,
      confirmPassword: signupConfirm,
      acceptTerms,
    });
    setErrors(validation.errors);
    if (!validation.valid) return;

    setIsSubmitting(true);
    await simulateLatency();
    setIsSubmitting(false);

    if (findUserByEmail(users, signupEmail)) {
      setErrors({ email: 'Já existe uma conta cadastrada com este e-mail.' });
      return;
    }

    setPendingSignupDraft({
      name: signupName.trim(),
      email: normalizeEmail(signupEmail),
      password: signupPassword,
    });
    startOtpStep('verify-email', normalizeEmail(signupEmail));
  };

  const handleVerifySignupOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const check = validateOtpCode(otpEntered, otpExpected);
    if (!check.valid) {
      setFormError(check.error ?? 'Código inválido.');
      return;
    }
    if (!pendingSignupDraft) {
      setFormError('Sessão de cadastro expirada. Tente novamente.');
      return;
    }

    setIsSubmitting(true);
    await simulateLatency();
    const result = registerLocalUser(users, {
      ...pendingSignupDraft,
      provider: 'email',
      emailVerified: true,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    onUsersChange(result.users);
    onAuthenticated(createSessionFromUser(result.user, true));
  };

  const handleVerifyTwoFactor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const check = validateOtpCode(otpEntered, otpExpected);
    if (!check.valid) {
      setFormError(check.error ?? 'Código inválido.');
      return;
    }
    if (!pendingUser) {
      setFormError('Sessão expirada. Faça login novamente.');
      return;
    }

    setIsSubmitting(true);
    await simulateLatency();
    setIsSubmitting(false);

    onAuthenticated(createSessionFromUser(pendingUser, rememberMe));
  };

  const handleForgotSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const emailErr = validateEmail(pendingEmail || loginEmail);
    if (emailErr) {
      setErrors({ email: emailErr });
      return;
    }

    const normalized = normalizeEmail(pendingEmail || loginEmail);
    setIsSubmitting(true);
    await simulateLatency();
    setIsSubmitting(false);

    startOtpStep('reset-code', normalized);
  };

  const handleVerifyResetOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const check = validateOtpCode(otpEntered, otpExpected);
    if (!check.valid) {
      setFormError(check.error ?? 'Código inválido.');
      return;
    }

    setIsSubmitting(true);
    await simulateLatency(300);
    setIsSubmitting(false);

    setNewPassword('');
    setNewPasswordConfirm('');
    switchView('new-password');
  };

  const handleNewPasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const validation = validateResetPasswordForm(newPassword, newPasswordConfirm);
    setErrors(validation.errors);
    if (!validation.valid) return;

    setIsSubmitting(true);
    await simulateLatency();
    const existing = findUserByEmail(users, pendingEmail);
    if (existing) {
      onUsersChange(updateUserPassword(users, pendingEmail, newPassword));
    }
    setIsSubmitting(false);

    setLoginEmail(pendingEmail);
    setLoginPassword('');
    switchView('reset-success');
  };

  const handleOpenSocial = (provider: Exclude<AuthProvider, 'email'>) => {
    clearFeedback();
    setActiveSocial(provider);
    setCustomSocialEmail('');
    setCustomSocialName('');
    setView('social-auth');
  };

  const handleConfirmSocialProfile = async (profile: {
    name: string;
    email: string;
  }) => {
    clearFeedback();
    setIsSubmitting(true);
    await simulateLatency(480);
    const result = upsertSocialUser(users, activeSocial, profile);
    setIsSubmitting(false);

    onUsersChange(result.users);
    onAuthenticated(createSessionFromUser(result.user, rememberMe));
  };

  const handleCustomSocialSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearFeedback();

    const nameErr =
      customSocialName.trim().length < 2 ? 'Informe seu nome.' : undefined;
    const emailErr = validateEmail(customSocialEmail);
    if (nameErr || emailErr) {
      setErrors({ name: nameErr, email: emailErr });
      return;
    }

    await handleConfirmSocialProfile({
      name: customSocialName.trim(),
      email: normalizeEmail(customSocialEmail),
    });
  };

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) setFormError(null);
  };

  const renderSocialSection = () => (
    <div className="space-y-4">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-neutral-200 dark:border-white/[0.08]" />
        <span className="mx-3 text-xs text-neutral-500 dark:text-gray-500 whitespace-nowrap">
          ou continue com
        </span>
        <div className="flex-grow border-t border-neutral-200 dark:border-white/[0.08]" />
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <button
          type="button"
          onClick={() => handleOpenSocial('google')}
          className="h-11 w-full rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 text-neutral-900 dark:bg-[#111111] dark:hover:bg-white/[0.06] dark:border-white/10 dark:hover:border-white/20 text-sm font-medium dark:text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
        >
          <SocialIcon provider="google" className="size-4" />
          <span>{SOCIAL_PROVIDER_META.google.label}</span>
        </button>

        <div className="grid grid-cols-3 gap-2.5">
          {SOCIAL_PROVIDERS.filter((p) => p !== 'google').map((provider) => (
            <button
              key={provider}
              type="button"
              onClick={() => handleOpenSocial(provider)}
              aria-label={SOCIAL_PROVIDER_META[provider].label}
              className="h-11 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 text-neutral-700 hover:text-neutral-950 dark:bg-[#111111] dark:hover:bg-white/[0.06] dark:border-white/10 dark:hover:border-white/20 text-xs font-medium dark:text-gray-200 dark:hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
            >
              <SocialIcon provider={provider} className="size-4" />
              <span>{SOCIAL_PROVIDER_META[provider].name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const inputBaseClass = (hasError: boolean) =>
    `h-11 w-full rounded-lg bg-neutral-50 dark:bg-[#111111] border pl-10 pr-3.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 transition-colors focus:outline-none ${
      hasError
        ? 'border-rose-500/70 focus:border-rose-500 dark:border-rose-400/70 dark:focus:border-rose-400'
        : 'border-neutral-300 focus:border-neutral-600 dark:border-white/10 dark:focus:border-white/45'
    }`;

  return (
    <main className="pt-20 sm:pt-24 pb-12 px-4 sm:px-6 min-h-screen flex flex-col items-center justify-center">
      <div className="w-full max-w-5xl space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer rounded-md py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Voltar para o início</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-6 items-stretch">
          <AuthShowcasePanel />

          <section
            aria-label="Autenticação"
            className="rounded-xl bg-white dark:bg-[#18181A] border border-neutral-200 dark:border-white/[0.08] p-6 sm:p-8 flex flex-col justify-center shadow-sm dark:shadow-none transition-colors duration-300"
          >
            <div className="lg:hidden flex items-center gap-2.5 mb-6">
              <img src={BRAND_LOGO} alt="CineArco logo" className="size-7 shrink-0" />
              <span className="text-base font-semibold text-neutral-900 dark:text-white">CineArco</span>
            </div>

            {(view === 'login' || view === 'signup') && (
              <div
                role="tablist"
                aria-label="Modo de autenticação"
                className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#111111] border border-neutral-200/80 dark:border-white/[0.06] mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'login'}
                  onClick={() => switchView('login')}
                  className={`h-9 rounded-md text-sm font-medium transition cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40 ${
                    view === 'login'
                      ? 'bg-white text-neutral-950 shadow-sm dark:bg-[#232327] dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'signup'}
                  onClick={() => switchView('signup')}
                  className={`h-9 rounded-md text-sm font-medium transition cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40 ${
                    view === 'signup'
                      ? 'bg-white text-neutral-950 shadow-sm dark:bg-[#232327] dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  Criar conta
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {formError && (
                  <div
                    role="alert"
                    className="mb-4 rounded-lg border border-rose-500/30 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 px-3.5 py-2.5 text-sm dark:text-rose-200"
                  >
                    {formError}
                  </div>
                )}

                {infoNotice && (
                  <div
                    role="status"
                    className="mb-4 rounded-lg border border-sky-500/30 bg-sky-50 text-sky-800 dark:border-sky-400/30 dark:bg-sky-500/10 px-3.5 py-2.5 text-sm dark:text-sky-200"
                  >
                    {infoNotice}
                  </div>
                )}

                {view === 'login' && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                        Bem-vindo de volta
                      </h1>
                      <p className="text-sm text-neutral-600 dark:text-gray-400">
                        Entre com sua conta para continuar.
                      </p>
                    </div>

                    <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                      <div>
                        <label
                          htmlFor="login-email"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          E-mail
                        </label>
                        <div className="relative">
                          <Mail
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="login-email"
                            type="email"
                            autoComplete="email"
                            value={loginEmail}
                            onChange={(e) => {
                              setLoginEmail(e.target.value);
                              clearFieldError('email');
                            }}
                            placeholder="voce@email.com"
                            className={inputBaseClass(Boolean(errors.email))}
                          />
                        </div>
                        {errors.email && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="login-password"
                            className="block text-sm text-neutral-700 dark:text-gray-300"
                          >
                            Senha
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setPendingEmail(loginEmail);
                              switchView('forgot-password');
                            }}
                            className="text-xs text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/40 rounded"
                          >
                            Esqueceu a senha?
                          </button>
                        </div>
                        <div className="relative">
                          <Lock
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="login-password"
                            type={showLoginPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={loginPassword}
                            onChange={(e) => {
                              setLoginPassword(e.target.value);
                              clearFieldError('password');
                            }}
                            placeholder="Sua senha"
                            className={`${inputBaseClass(Boolean(errors.password))} pr-11`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPassword((prev) => !prev)}
                            aria-label={showLoginPassword ? 'Ocultar senha' : 'Mostrar senha'}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-white/40"
                          >
                            {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {errors.password && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.password}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-0.5">
                        <label className="inline-flex items-center gap-2 text-sm text-neutral-700 dark:text-gray-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="size-4 rounded border-neutral-300 bg-white accent-neutral-900 dark:border-white/20 dark:bg-[#111111] dark:accent-white cursor-pointer"
                          />
                          <span>Manter conectado</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 disabled:opacity-60 text-sm font-medium dark:text-neutral-950 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                      >
                        {isSubmitting && (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        )}
                        <span>{isSubmitting ? 'Entrando...' : 'Entrar'}</span>
                      </button>
                    </form>

                    {renderSocialSection()}

                    <p className="text-center text-xs text-neutral-500 dark:text-gray-500 pt-1">
                      Conta de teste: demo@cinearco.example · CineArco@2026
                    </p>
                  </div>
                )}

                {view === 'signup' && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                        Criar sua conta
                      </h1>
                      <p className="text-sm text-neutral-600 dark:text-gray-400">
                        Comece gratuitamente em menos de um minuto.
                      </p>
                    </div>

                    <form onSubmit={handleSignupSubmit} noValidate className="space-y-4">
                      <div>
                        <label
                          htmlFor="signup-name"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          Nome completo
                        </label>
                        <div className="relative">
                          <User
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="signup-name"
                            type="text"
                            autoComplete="name"
                            value={signupName}
                            onChange={(e) => {
                              setSignupName(e.target.value);
                              clearFieldError('name');
                            }}
                            placeholder="Seu nome"
                            className={inputBaseClass(Boolean(errors.name))}
                          />
                        </div>
                        {errors.name && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="signup-email"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          E-mail
                        </label>
                        <div className="relative">
                          <Mail
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="signup-email"
                            type="email"
                            autoComplete="email"
                            value={signupEmail}
                            onChange={(e) => {
                              setSignupEmail(e.target.value);
                              clearFieldError('email');
                            }}
                            placeholder="voce@email.com"
                            className={inputBaseClass(Boolean(errors.email))}
                          />
                        </div>
                        {errors.email && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="signup-password"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          Senha
                        </label>
                        <div className="relative">
                          <Lock
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="signup-password"
                            type={showSignupPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={signupPassword}
                            onChange={(e) => {
                              setSignupPassword(e.target.value);
                              clearFieldError('password');
                            }}
                            placeholder="Mínimo de 8 caracteres"
                            className={`${inputBaseClass(Boolean(errors.password))} pr-11`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignupPassword((prev) => !prev)}
                            aria-label={showSignupPassword ? 'Ocultar senha' : 'Mostrar senha'}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-white/40"
                          >
                            {showSignupPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {errors.password && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.password}
                          </p>
                        )}
                        <PasswordStrengthMeter password={signupPassword} />
                      </div>

                      <div>
                        <label
                          htmlFor="signup-confirm"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          Confirmar senha
                        </label>
                        <div className="relative">
                          <Lock
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="signup-confirm"
                            type={showSignupConfirm ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={signupConfirm}
                            onChange={(e) => {
                              setSignupConfirm(e.target.value);
                              clearFieldError('confirmPassword');
                            }}
                            placeholder="Repita sua senha"
                            className={`${inputBaseClass(Boolean(errors.confirmPassword))} pr-11`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignupConfirm((prev) => !prev)}
                            aria-label={
                              showSignupConfirm
                                ? 'Ocultar confirmação de senha'
                                : 'Mostrar confirmação de senha'
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-white/40"
                          >
                            {showSignupConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {errors.confirmPassword && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.confirmPassword}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-neutral-600 dark:text-gray-400 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={acceptTerms}
                            onChange={(e) => {
                              setAcceptTerms(e.target.checked);
                              clearFieldError('acceptTerms');
                            }}
                            className="mt-0.5 size-4 rounded border-neutral-300 bg-white accent-neutral-900 dark:border-white/20 dark:bg-[#111111] dark:accent-white cursor-pointer shrink-0"
                          />
                          <span>
                            Concordo com os Termos de Uso e a Política de Privacidade
                            deste ambiente demonstrativo.
                          </span>
                        </label>
                        {errors.acceptTerms && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.acceptTerms}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 disabled:opacity-60 text-sm font-medium dark:text-neutral-950 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                      >
                        {isSubmitting && (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        )}
                        <span>{isSubmitting ? 'Criando conta...' : 'Continuar'}</span>
                      </button>
                    </form>

                    {renderSocialSection()}
                  </div>
                )}

                {view === 'forgot-password' && (
                  <div className="space-y-5">
                    <button
                      type="button"
                      onClick={() => switchView('login')}
                      className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer"
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>Voltar para o login</span>
                    </button>

                    <div className="space-y-1">
                      <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                        Recuperar senha
                      </h1>
                      <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                        Informe o e-mail da sua conta para receber um código de
                        verificação de 6 dígitos.
                      </p>
                    </div>

                    <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                      <div>
                        <label
                          htmlFor="forgot-email"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          E-mail cadastrado
                        </label>
                        <div className="relative">
                          <Mail
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="forgot-email"
                            type="email"
                            autoComplete="email"
                            value={pendingEmail}
                            onChange={(e) => {
                              setPendingEmail(e.target.value);
                              clearFieldError('email');
                            }}
                            placeholder="voce@email.com"
                            className={inputBaseClass(Boolean(errors.email))}
                          />
                        </div>
                        {errors.email && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 disabled:opacity-60 text-sm font-medium dark:text-neutral-950 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                      >
                        {isSubmitting && (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        )}
                        <span>{isSubmitting ? 'Enviando...' : 'Enviar código'}</span>
                      </button>
                    </form>
                  </div>
                )}

                {(view === 'verify-email' ||
                  view === 'reset-code' ||
                  view === 'two-factor') && (
                  <div className="space-y-5">
                    <button
                      type="button"
                      onClick={() =>
                        switchView(
                          view === 'verify-email'
                            ? 'signup'
                            : view === 'reset-code'
                              ? 'forgot-password'
                              : 'login',
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer"
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>Voltar</span>
                    </button>

                    <div className="space-y-1.5">
                      <div className="size-10 rounded-lg bg-neutral-100 border border-neutral-200 dark:bg-white/[0.06] dark:border-white/10 flex items-center justify-center text-neutral-900 dark:text-white mb-3">
                        {view === 'two-factor' ? (
                          <ShieldCheck size={20} aria-hidden="true" />
                        ) : (
                          <Mail size={20} aria-hidden="true" />
                        )}
                      </div>
                      <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                        {view === 'verify-email'
                          ? 'Confirme seu e-mail'
                          : view === 'reset-code'
                            ? 'Código de recuperação'
                            : 'Verificação em 2 etapas'}
                      </h1>
                      <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                        Digite o código de 6 dígitos enviado para{' '}
                        <span className="text-neutral-800 dark:text-gray-200 font-medium">
                          {pendingEmail}
                        </span>
                        .
                      </p>
                    </div>

                    <form
                      onSubmit={
                        view === 'verify-email'
                          ? handleVerifySignupOtp
                          : view === 'reset-code'
                            ? handleVerifyResetOtp
                            : handleVerifyTwoFactor
                      }
                      noValidate
                      className="space-y-4"
                    >
                      <OtpInput
                        value={otpEntered}
                        onChange={(val) => {
                          setOtpEntered(val);
                          if (formError) setFormError(null);
                        }}
                        hasError={Boolean(formError)}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 dark:text-gray-400 pt-1">
                        <span>
                          Código demonstrativo:{' '}
                          <strong className="text-neutral-950 dark:text-white font-semibold tabular-nums">
                            {otpExpected}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpEntered(otpExpected);
                            if (formError) setFormError(null);
                          }}
                          className="text-neutral-700 dark:text-gray-300 hover:text-neutral-950 dark:hover:text-white underline underline-offset-2 transition cursor-pointer"
                        >
                          Preencher código
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 disabled:opacity-60 text-sm font-medium dark:text-neutral-950 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                      >
                        {isSubmitting && (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        )}
                        <span>
                          {isSubmitting ? 'Verificando...' : 'Confirmar código'}
                        </span>
                      </button>
                    </form>

                    <div className="flex items-center justify-center gap-1.5 text-xs text-neutral-600 dark:text-gray-400">
                      <span>Não recebeu o código?</span>
                      <button
                        type="button"
                        disabled={resendTimer > 0}
                        onClick={handleResendCode}
                        className="text-neutral-950 dark:text-white hover:underline disabled:text-neutral-500 dark:text-gray-500 disabled:no-underline cursor-pointer disabled:cursor-default tabular-nums"
                      >
                        {resendTimer > 0
                          ? `Reenviar em ${resendTimer}s`
                          : 'Reenviar código'}
                      </button>
                    </div>
                  </div>
                )}

                {view === 'new-password' && (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                        Definir nova senha
                      </h1>
                      <p className="text-sm text-neutral-600 dark:text-gray-400">
                        Escolha uma senha forte para{' '}
                        <span className="text-neutral-800 dark:text-gray-200 font-medium">
                          {pendingEmail}
                        </span>
                        .
                      </p>
                    </div>

                    <form
                      onSubmit={handleNewPasswordSubmit}
                      noValidate
                      className="space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="new-password"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          Nova senha
                        </label>
                        <div className="relative">
                          <Lock
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="new-password"
                            type={showNewPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(e) => {
                              setNewPassword(e.target.value);
                              clearFieldError('password');
                            }}
                            placeholder="Mínimo de 8 caracteres"
                            className={`${inputBaseClass(Boolean(errors.password))} pr-11`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            aria-label={showNewPassword ? 'Ocultar senha' : 'Mostrar senha'}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer rounded"
                          >
                            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {errors.password && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.password}
                          </p>
                        )}
                        <PasswordStrengthMeter password={newPassword} />
                      </div>

                      <div>
                        <label
                          htmlFor="new-password-confirm"
                          className="block text-sm text-neutral-700 dark:text-gray-300 mb-1.5"
                        >
                          Confirmar nova senha
                        </label>
                        <div className="relative">
                          <Lock
                            size={16}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="new-password-confirm"
                            type={showNewPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={newPasswordConfirm}
                            onChange={(e) => {
                              setNewPasswordConfirm(e.target.value);
                              clearFieldError('confirmPassword');
                            }}
                            placeholder="Repita a nova senha"
                            className={inputBaseClass(Boolean(errors.confirmPassword))}
                          />
                        </div>
                        {errors.confirmPassword && (
                          <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                            {errors.confirmPassword}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 disabled:opacity-60 text-sm font-medium dark:text-neutral-950 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                      >
                        {isSubmitting && (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        )}
                        <span>{isSubmitting ? 'Salvando...' : 'Salvar nova senha'}</span>
                      </button>
                    </form>
                  </div>
                )}

                {view === 'reset-success' && (
                  <div className="space-y-5 text-center py-4">
                    <div className="size-12 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 dark:bg-emerald-500/15 dark:border-emerald-400/30 flex items-center justify-center dark:text-emerald-400">
                      <CheckCircle2 size={24} aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                        Senha atualizada
                      </h1>
                      <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400 max-w-sm mx-auto">
                        Sua senha foi redefinida com sucesso. Agora você já pode
                        entrar usando as novas credenciais.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchView('login')}
                      className="h-11 w-full rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 text-sm font-medium dark:text-neutral-950 transition cursor-pointer"
                    >
                      Voltar para o login
                    </button>
                  </div>
                )}

                {view === 'social-auth' && (
                  <div className="space-y-5">
                    <button
                      type="button"
                      onClick={() => switchView('login')}
                      className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-gray-400 hover:text-neutral-950 dark:hover:text-white transition cursor-pointer"
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>Outras opções de acesso</span>
                    </button>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5 text-neutral-950 dark:text-white mb-2">
                        <SocialIcon provider={activeSocial} className="size-6" />
                        <h1 className="text-2xl font-semibold tracking-tight">
                          Entrar com {SOCIAL_PROVIDER_META[activeSocial].name}
                        </h1>
                      </div>
                      <p className="text-sm text-neutral-600 dark:text-gray-400">
                        {SOCIAL_PROVIDER_META[activeSocial].description}
                      </p>
                    </div>

                    <div className="space-y-2">
                      {DEMO_SOCIAL_PROFILES[activeSocial].map((profile) => {
                        const initials = profile.name
                          .split(' ')
                          .map((part) => part[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase();
                        return (
                          <button
                            key={profile.email}
                            type="button"
                            disabled={isSubmitting}
                            onClick={() =>
                              handleConfirmSocialProfile({
                                name: profile.name,
                                email: profile.email,
                              })
                            }
                            className="w-full rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 hover:border-neutral-300 dark:bg-[#111111] dark:hover:bg-white/[0.06] dark:border-white/10 dark:hover:border-white/25 px-3.5 py-3 flex items-center gap-3 text-left transition cursor-pointer disabled:opacity-60"
                          >
                            <span className="size-9 rounded-full bg-neutral-200 text-neutral-900 dark:bg-white/10 text-xs font-semibold dark:text-white flex items-center justify-center shrink-0">
                              {initials}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium text-neutral-950 dark:text-white truncate">
                                {profile.name}
                              </span>
                              <span className="block text-xs text-neutral-600 dark:text-gray-400 truncate">
                                {profile.email} · {profile.handle}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative flex items-center py-0.5">
                      <div className="flex-grow border-t border-neutral-200 dark:border-white/[0.08]" />
                      <span className="mx-3 text-xs text-neutral-500 dark:text-gray-500 whitespace-nowrap">
                        ou use outro e-mail
                      </span>
                      <div className="flex-grow border-t border-neutral-200 dark:border-white/[0.08]" />
                    </div>

                    <form
                      onSubmit={handleCustomSocialSubmit}
                      noValidate
                      className="space-y-3"
                    >
                      <div>
                        <label
                          htmlFor="social-name"
                          className="block text-xs text-neutral-600 dark:text-gray-400 mb-1"
                        >
                          Nome do perfil
                        </label>
                        <div className="relative">
                          <User
                            size={15}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="social-name"
                            type="text"
                            value={customSocialName}
                            onChange={(e) => {
                              setCustomSocialName(e.target.value);
                              clearFieldError('name');
                            }}
                            placeholder="Ex.: Ana Souza"
                            className={inputBaseClass(Boolean(errors.name))}
                          />
                        </div>
                        {errors.name && (
                          <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="social-email"
                          className="block text-xs text-neutral-600 dark:text-gray-400 mb-1"
                        >
                          E-mail da conta {SOCIAL_PROVIDER_META[activeSocial].name}
                        </label>
                        <div className="relative">
                          <Mail
                            size={15}
                            aria-hidden="true"
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 dark:text-gray-500 pointer-events-none"
                          />
                          <input
                            id="social-email"
                            type="email"
                            value={customSocialEmail}
                            onChange={(e) => {
                              setCustomSocialEmail(e.target.value);
                              clearFieldError('email');
                            }}
                            placeholder="voce@provedor.com"
                            className={inputBaseClass(Boolean(errors.email))}
                          />
                        </div>
                        {errors.email && (
                          <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 disabled:opacity-60 text-sm font-medium dark:text-neutral-950 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                      >
                        {isSubmitting && (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        )}
                        <span>
                          Continuar com {SOCIAL_PROVIDER_META[activeSocial].name}
                        </span>
                      </button>
                    </form>

                    <p className="text-center text-xs text-neutral-500 dark:text-gray-500">
                      Autenticação simulada no front-end — nenhuma chamada externa é feita.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </div>
    </main>
  );
}
