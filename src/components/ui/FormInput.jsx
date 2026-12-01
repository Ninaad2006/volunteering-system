import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, AlertCircle } from 'lucide-react';

/**
 * FormInput component modeled after the Figma Design System (Inputs 131:4229 & LogIn 248:8765):
 * - Top label + optional right-aligned status tag ("Mandatory" / "Optional")
 * - Clean 8px rounded white field with semantic border (#909090 default, #64C661 valid, rose error)
 * - Right-aligned validation tick or password visibility toggle
 * - Bottom helper/error text
 */
export default function FormInput({
  label,
  required = false,
  requirementText,
  type = 'text',
  value,
  onChange,
  placeholder,
  icon: Icon,
  isValid = false,
  error = '',
  helperText = '',
  onHelperClick,
  disabled = false,
  maxLength,
  min,
  max,
  className = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const borderClass = error
    ? 'border-rose-500 focus-within:border-rose-600 focus-within:ring-2 focus-within:ring-rose-500/15'
    : isValid
    ? 'border-[#64C661] focus-within:border-[#64C661] focus-within:ring-2 focus-within:ring-[#64C661]/20'
    : 'border-[#909090]/60 focus-within:border-[#292929] focus-within:ring-2 focus-within:ring-[#292929]/10';

  const rightLabel = requirementText !== undefined ? requirementText : required ? 'Mandatory' : '';

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {(label || rightLabel) && (
        <div className="flex items-center justify-between px-1">
          {label && (
            <label className="text-[13px] font-semibold text-[#292929] tracking-tight">
              {label}
            </label>
          )}
          {rightLabel && (
            <span className="text-[11px] font-normal text-[#9F9F9F]">
              {rightLabel}
            </span>
          )}
        </div>
      )}

      <div
        className={`flex items-center gap-2.5 bg-white border rounded-[8px] px-3.5 py-2.5 transition-all ${borderClass} ${
          disabled ? 'bg-stone-100 opacity-70 cursor-not-allowed' : ''
        }`}
      >
        {Icon && <Icon className="w-4 h-4 text-[#909090] shrink-0" />}

        <input
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          maxLength={maxLength}
          min={min}
          max={max}
          className="w-full bg-transparent text-sm text-[#292929] placeholder:text-[#9F9F9F] focus:outline-none disabled:cursor-not-allowed"
          {...props}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[#909090] hover:text-[#292929] transition p-0.5 shrink-0"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        ) : error ? (
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
        ) : isValid ? (
          <CheckCircle2 className="w-4 h-4 text-[#64C661] shrink-0 fill-[#64C661]/15" />
        ) : null}
      </div>

      {(error || helperText) && (
        <div className="px-1">
          {error ? (
            <p className="text-[11px] font-medium text-rose-600">{error}</p>
          ) : onHelperClick ? (
            <button
              type="button"
              onClick={onHelperClick}
              className="text-[11px] font-normal text-[#909090] hover:text-[#292929] hover:underline transition"
            >
              {helperText}
            </button>
          ) : (
            <p className="text-[11px] font-normal text-[#9F9F9F]">{helperText}</p>
          )}
        </div>
      )}
    </div>
  );
}
