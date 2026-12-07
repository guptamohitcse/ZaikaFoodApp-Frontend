import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export const InputField = ({ label, id, type = 'text', placeholder, error, icon: Icon, register, ...props }) => {
  const [showPw, setShowPw] = useState(false);
  const isPassword = type === 'password';
  const inputType  = isPassword ? (showPw ? 'text' : 'password') : type;

  return (
    <div style={{ width: '100%', marginBottom: '14px' }}>
      <label htmlFor={id} style={{
        display: 'block', fontSize: '0.68rem', fontWeight: 700,
        textTransform: 'uppercase', letterSpacing: '0.1em',
        color: '#3a1a0a', marginBottom: '5px',
      }}>
        {label}
      </label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {Icon && (
          <div style={{
            position: 'absolute', left: '13px',
            color: '#c0603a', pointerEvents: 'none',
          }}>
            <Icon size={16} />
          </div>
        )}
        <input
          id={id} type={inputType} placeholder={placeholder}
          {...(register ? register(id) : {})}
          style={{
            width: '100%',
            background: '#fdf6f0',
            color: '#1a0a06',
            fontSize: '0.875rem',
            borderRadius: '12px',
            padding: `11px 44px 11px ${Icon ? '40px' : '14px'}`,
            paddingRight: isPassword ? '44px' : '14px',
            border: error ? '1.5px solid #e63329' : '1.5px solid rgba(230,51,41,0.2)',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxSizing: 'border-box',
          }}
          onFocus={e => {
            e.target.style.borderColor = '#e63329';
            e.target.style.boxShadow   = '0 0 0 3px rgba(230,51,41,0.12)';
          }}
          onBlur={e => {
            e.target.style.borderColor = error ? '#e63329' : 'rgba(230,51,41,0.2)';
            e.target.style.boxShadow   = 'none';
          }}
          {...props}
        />
        {isPassword && (
          <button type="button" onClick={() => setShowPw(!showPw)}
            style={{
              position: 'absolute', right: '13px',
              color: '#7a4a3a', background: 'none', border: 'none',
              cursor: 'pointer', padding: '0', display: 'flex',
            }}>
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && (
        <p style={{ marginTop: '5px', fontSize: '0.72rem', color: '#e63329', fontWeight: 600 }}>
          &bull; {error}
        </p>
      )}
    </div>
  );
};

export default InputField;
