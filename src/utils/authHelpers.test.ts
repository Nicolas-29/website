import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePasswordStrength,
  findUserByEmail,
  generateVerificationCode,
  getInitialDemoUsers,
  normalizeOtpInput,
  registerLocalUser,
  updateUserPassword,
  upsertSocialUser,
  validateLoginForm,
  validateOtpCode,
  validateResetPasswordForm,
  validateSignupForm,
  verifyLocalCredentials,
} from './authHelpers';

test('evaluatePasswordStrength scores weak, medium, and strong passwords', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('1234').score, 1);
  assert.equal(evaluatePasswordStrength('abcdefgh').score, 1);
  assert.equal(evaluatePasswordStrength('Abcdef12').score, 3);
  assert.equal(evaluatePasswordStrength('CineArco@2026').score, 4);
  assert.equal(evaluatePasswordStrength('CineArco@2026').label, 'Forte');
});

test('validateLoginForm catches empty/invalid fields and accepts valid credentials', () => {
  const empty = validateLoginForm('', '');
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.password);

  const invalid = validateLoginForm('not-an-email', '123');
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);

  const ok = validateLoginForm('demo@cinearco.example', 'CineArco@2026');
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('validateSignupForm enforces name, email, strong password, matching confirm, and terms', () => {
  const invalid = validateSignupForm({
    name: 'A',
    email: 'bad',
    password: 'weak',
    confirmPassword: 'other',
    acceptTerms: false,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);
  assert.ok(invalid.errors.confirmPassword);
  assert.ok(invalid.errors.acceptTerms);

  const valid = validateSignupForm({
    name: 'Nicolas Cardoso',
    email: 'nicolas@example.com',
    password: 'Password@123',
    confirmPassword: 'Password@123',
    acceptTerms: true,
  });
  assert.equal(valid.valid, true);
});

test('OTP helpers strip non-digits, generate 6 digits, and validate equality', () => {
  assert.equal(normalizeOtpInput('12a-34b 5678'), '123456');
  assert.equal(generateVerificationCode(() => 0), '100000');
  assert.equal(generateVerificationCode(() => 0.5), '550000');
  assert.equal(validateOtpCode('12345', '123456').valid, false);
  assert.equal(validateOtpCode('654321', '123456').valid, false);
  assert.equal(validateOtpCode('123456', '123456').valid, true);
});

test('validateResetPasswordForm rejects mismatched passwords and accepts strong match', () => {
  assert.equal(validateResetPasswordForm('Abcd1234', 'Abcd1235').valid, false);
  assert.equal(validateResetPasswordForm('short', 'short').valid, false);
  assert.equal(validateResetPasswordForm('NovaSenha@9', 'NovaSenha@9').valid, true);
});

test('local user registration, credential check, and password recovery update work end-to-end', () => {
  const seed = getInitialDemoUsers();
  assert.equal(verifyLocalCredentials(seed, 'demo@cinearco.example', 'CineArco@2026').ok, true);
  assert.equal(verifyLocalCredentials(seed, 'demo@cinearco.example', 'wrong').ok, false);

  const reg = registerLocalUser(seed, {
    name: 'Maria Silva',
    email: 'Maria@Example.com',
    password: 'Initial@123',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  assert.equal(
    registerLocalUser(reg.users, {
      name: 'Maria Duplicada',
      email: 'maria@example.com',
      password: 'Other@123',
    }).ok,
    false,
  );

  const updatedUsers = updateUserPassword(reg.users, 'maria@example.com', 'Recovered@99');
  assert.equal(verifyLocalCredentials(updatedUsers, 'maria@example.com', 'Initial@123').ok, false);
  assert.equal(verifyLocalCredentials(updatedUsers, 'maria@example.com', 'Recovered@99').ok, true);
});

test('upsertSocialUser creates a new verified social profile and blocks password login on it', () => {
  const seed = getInitialDemoUsers();
  const result = upsertSocialUser(seed, 'google', {
    name: 'Ana Costa',
    email: 'ana@gmail.com',
  });

  assert.equal(result.user.provider, 'google');
  assert.equal(result.user.emailVerified, true);
  assert.ok(findUserByEmail(result.users, 'ana@gmail.com'));

  const pwAttempt = verifyLocalCredentials(result.users, 'ana@gmail.com', 'anything123');
  assert.equal(pwAttempt.ok, false);
  if (!pwAttempt.ok) {
    assert.match(pwAttempt.error, /Google/);
  }
});
