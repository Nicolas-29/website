import { Check, Minus } from 'lucide-react';
import { evaluatePasswordStrength } from '../../utils/authHelpers';

interface PasswordStrengthMeterProps {
  password: string;
}

const SCORE_COLOR: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-neutral-200 dark:bg-white/10',
  1: 'bg-rose-500 dark:bg-rose-400',
  2: 'bg-amber-500 dark:bg-amber-400',
  3: 'bg-sky-500 dark:bg-sky-400',
  4: 'bg-emerald-500 dark:bg-emerald-400',
};

const SCORE_TEXT_COLOR: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'text-neutral-500 dark:text-gray-500',
  1: 'text-rose-600 dark:text-rose-400',
  2: 'text-amber-600 dark:text-amber-400',
  3: 'text-sky-600 dark:text-sky-400',
  4: 'text-emerald-600 dark:text-emerald-400',
};

export default function PasswordStrengthMeter({
  password,
}: PasswordStrengthMeterProps) {
  const { score, label, rules } = evaluatePasswordStrength(password);

  const checklist = [
    { met: rules.minLength, text: '8+ caracteres' },
    { met: rules.hasUpper && rules.hasLower, text: 'Maiúsculas e minúsculas' },
    { met: rules.hasNumber, text: 'Pelo menos um número' },
    { met: rules.hasSymbol, text: 'Um símbolo (!@#$)' },
  ];

  return (
    <div className="mt-2.5 space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-neutral-500 dark:text-gray-400">Força da senha</span>
        <span className={`font-medium ${SCORE_TEXT_COLOR[score]}`}>{label}</span>
      </div>

      <div
        className="grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-label="Força da senha"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={score}
        aria-valuetext={label}
      >
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1 rounded-full transition-colors duration-200 ${
              score >= step
                ? SCORE_COLOR[score]
                : 'bg-neutral-200 dark:bg-white/10'
            }`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        {checklist.map((item) => (
          <li
            key={item.text}
            className={`flex items-center gap-1.5 ${
              item.met
                ? 'text-neutral-800 dark:text-gray-200'
                : 'text-neutral-400 dark:text-gray-500'
            }`}
          >
            {item.met ? (
              <Check
                size={12}
                className="text-emerald-600 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Minus
                size={12}
                className="text-neutral-400 dark:text-gray-600 shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
