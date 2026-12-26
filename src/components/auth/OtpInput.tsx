import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { normalizeOtpInput } from '../../utils/authHelpers';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
}

const OTP_LENGTH = 6;

export default function OtpInput({
  value,
  onChange,
  disabled = false,
  hasError = false,
  autoFocus = true,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const clean = normalizeOtpInput(value);
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => clean[i] ?? '');

  const focusIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputsRef.current[clamped]?.focus();
    inputsRef.current[clamped]?.select();
  };

  const handleChange = (index: number, raw: string) => {
    const onlyDigits = raw.replace(/\D/g, '');
    if (!onlyDigits) {
      const next = digits.slice();
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    const next = digits.slice();
    let cursor = index;
    for (const ch of onlyDigits) {
      if (cursor >= OTP_LENGTH) break;
      next[cursor] = ch;
      cursor += 1;
    }
    onChange(next.join(''));
    if (cursor < OTP_LENGTH) {
      focusIndex(cursor);
    } else {
      focusIndex(OTP_LENGTH - 1);
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        const next = digits.slice();
        next[index] = '';
        onChange(next.join(''));
        return;
      }
      if (index > 0) {
        event.preventDefault();
        const next = digits.slice();
        next[index - 1] = '';
        onChange(next.join(''));
        focusIndex(index - 1);
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusIndex(index - 1);
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = normalizeOtpInput(event.clipboardData.getData('text'));
    if (!pasted) return;
    onChange(pasted);
    focusIndex(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  return (
    <div
      className="grid grid-cols-6 gap-2 sm:gap-2.5"
      role="group"
      aria-label="Código de verificação de 6 dígitos"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          autoFocus={autoFocus && index === 0}
          maxLength={OTP_LENGTH}
          disabled={disabled}
          value={digit}
          aria-label={`Dígito ${index + 1} de ${OTP_LENGTH}`}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          className={`h-12 sm:h-13 w-full rounded-lg bg-neutral-50 dark:bg-[#111111] border text-center text-lg font-semibold tabular-nums text-neutral-950 dark:text-white transition-colors focus:outline-none ${
            hasError
              ? 'border-rose-500/70 focus:border-rose-500 dark:border-rose-400/70 dark:focus:border-rose-400'
              : 'border-neutral-300 focus:border-neutral-700 dark:border-white/12 dark:focus:border-white/50'
          } disabled:opacity-50`}
        />
      ))}
    </div>
  );
}
