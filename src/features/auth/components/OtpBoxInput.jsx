import React, { useRef } from 'react';

export const OtpBoxInput = ({ value = '', onChange, disabled = false, label = '6-digit verification code' }) => {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const emit = (arr) => {
    onChange(arr.join('').slice(0, 6));
  };

  const handleChange = (idx, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) {
      const next = [...digits];
      next[idx] = '';
      emit(next);
      return;
    }

    if (raw.length > 1) {
      // Handle paste or autofill inside single box
      const pasted = raw.slice(0, 6).split('');
      const next = Array.from({ length: 6 }, (_, i) => pasted[i] || digits[i] || '');
      emit(next);
      const focusIdx = Math.min(5, pasted.length);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = raw;
    emit(next);
    if (idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = Array.from({ length: 6 }, (_, i) => text[i] || '');
    emit(next);
    inputsRef.current[Math.min(5, text.length - 1)]?.focus();
  };

  return (
    <div role="group" aria-label={label} className="flex justify-between gap-2">
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          disabled={disabled}
          value={digit}
          aria-label={`Digit ${idx + 1} of 6`}
          onChange={(e) => handleChange(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          className="tabular-nums h-12 w-11 rounded-xl border border-white/[0.12] bg-[#0A0A0A] text-center font-display text-xl font-bold text-white transition-colors duration-200 focus:border-[#F26B0F] sm:h-13 sm:w-12"
        />
      ))}
    </div>
  );
};

export default OtpBoxInput;
