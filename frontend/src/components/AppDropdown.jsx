import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const AppDropdown = ({
  options = [],
  value,
  onChange,
  placeholder = 'Select...',
  disabled = false,
  hasError = false,
  clearable = false,
  className = '',
  size = 'default', // 'default' | 'sm'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selected = options.find((opt) => String(opt.value) === String(value)) || null;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    onChange(option.value);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen((prev) => !prev);
    }
  };

  const sizeClasses = size === 'sm'
    ? 'px-3 py-2 text-sm'
    : 'px-4 py-2.5 text-sm';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className={`w-full ${sizeClasses} border rounded-lg text-left flex items-center justify-between transition-all outline-none ${
          disabled
            ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
            : hasError
              ? 'border-rose-300 bg-rose-50'
              : isOpen
                ? 'border-sky-500 ring-2 ring-sky-500 bg-white'
                : 'border-slate-300 hover:border-slate-400 bg-white'
        }`}
      >
        <span className={selected ? 'text-slate-800' : 'text-slate-400'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform flex-shrink-0 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
          <div className="max-h-48 overflow-y-auto">
            {clearable && value && (
              <div
                onClick={() => { onChange(''); setIsOpen(false); }}
                className="px-4 py-2.5 cursor-pointer text-sm text-slate-400 hover:bg-slate-50 border-b border-slate-100"
              >
                {placeholder}
              </div>
            )}
            {options.length > 0 ? (
              options.map((option) => (
                <div
                  key={option.value}
                  onClick={() => handleSelect(option)}
                  className={`px-4 py-2.5 cursor-pointer flex items-center justify-between text-sm transition-colors ${
                    String(option.value) === String(value)
                      ? 'bg-sky-50 text-sky-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{option.label}</span>
                  {String(option.value) === String(value) && (
                    <Check className="w-4 h-4 text-sky-600 flex-shrink-0" />
                  )}
                </div>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-sm text-slate-400">
                No options available
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AppDropdown;
