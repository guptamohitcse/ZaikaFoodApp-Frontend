import React from 'react';

export const PasswordStrength = ({ password = '' }) => {
  const calculateStrength = (pwd) => {
    let score = 0;
    if (!pwd) return 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return score;
  };

  const strength = calculateStrength(password);

  const getLabel = () => {
    if (strength <= 1) return { text: 'Weak', color: 'bg-red-500', textColor: 'text-red-400' };
    if (strength <= 3) return { text: 'Medium', color: 'bg-warmOrange', textColor: 'text-warmOrange' };
    return { text: 'Strong', color: 'bg-green-500', textColor: 'text-green-400' };
  };

  const { text, color, textColor } = getLabel();

  if (!password) return null;

  return (
    <div className="w-full mt-1 mb-3">
      <div className="flex justify-between items-center text-xs mb-1">
        <span className="text-gray-400">Password strength:</span>
        <span className={`font-semibold ${textColor}`}>{text}</span>
      </div>
      <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden flex gap-1">
        {[1, 2, 3, 4, 5].map((lvl) => (
          <div
            key={lvl}
            className={`h-full flex-1 transition-all duration-300 rounded-full ${
              lvl <= strength ? color : 'bg-transparent'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
