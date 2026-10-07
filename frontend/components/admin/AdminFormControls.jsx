import React from 'react';

/**
 * Standard Admin Form Input with uniform labeling and focus styling.
 */
export function FormInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  helperText,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        required={required}
        disabled={disabled}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        {...props}
      />
      {helperText && (
        <p className="text-[11px] text-slate-500">{helperText}</p>
      )}
    </div>
  );
}

/**
 * Standard Admin Form Textarea.
 */
export function FormTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  required = false,
  helperText,
  className = '',
  ...props
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <textarea
        rows={rows}
        required={required}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900 transition-colors"
        {...props}
      />
      {helperText && (
        <p className="text-[11px] text-slate-500">{helperText}</p>
      )}
    </div>
  );
}

/**
 * Standard Admin Form Toggle Switch.
 */
export function FormToggle({
  label,
  checked,
  onChange,
  description,
  className = '',
}) {
  return (
    <label className={`flex items-start gap-2.5 cursor-pointer select-none ${className}`}>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={onChange}
        className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
      />
      <div>
        {label && (
          <span className="text-xs font-bold text-slate-800 block">
            {label}
          </span>
        )}
        {description && (
          <p className="text-[11px] text-slate-500">{description}</p>
        )}
      </div>
    </label>
  );
}
