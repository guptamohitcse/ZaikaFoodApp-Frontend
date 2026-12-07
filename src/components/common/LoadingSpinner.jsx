import React from 'react';

export const LoadingSpinner = ({ size = 20, className = "" }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`border-2 border-white/30 border-t-white rounded-full animate-spin inline-block ${className}`}
    />
  );
};
