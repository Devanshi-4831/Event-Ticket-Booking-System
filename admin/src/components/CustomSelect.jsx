import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Trash2, Plus } from 'lucide-react';

export default function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  compact = false,
  ariaLabel,
  onAddOption,
  onDeleteOption,
  addPlaceholder = 'New category...',
}) {
  const [open, setOpen] = useState(false);
  const [newText, setNewText] = useState('');
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const normalized = options.map((opt) =>
    typeof opt === 'object' ? opt : { value: opt, label: String(opt) }
  );
  const selected = normalized.find((o) => String(o.value) === String(value));

  const handleAdd = () => {
    const trimmed = newText.trim();
    if (!trimmed || !onAddOption) return;
    onAddOption(trimmed);
    setNewText('');
    setOpen(false);
  };

  return (
    <div
      ref={wrapRef}
      className={`custom-select ${compact ? 'custom-select-compact' : ''} ${
        open ? 'open' : ''
      }`}
    >
      <button
        type="button"
        className="custom-select-trigger"
        onClick={() => setOpen((p) => !p)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span>{selected ? selected.label : placeholder}</span>
        <ChevronDown size={15} className="custom-select-chevron" />
      </button>

      {open && (
        <div className="custom-select-menu" role="listbox">
          <ul className="custom-select-list">
            {normalized.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <li key={String(opt.value)} className="custom-select-row">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`custom-select-option ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check size={14} />}
                  </button>

                  {onDeleteOption && (
                    <button
                      type="button"
                      className="custom-select-del-btn"
                      title={`Delete ${opt.label}`}
                      aria-label={`Delete ${opt.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen(false);
                        onDeleteOption(opt.value);
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {onAddOption && (
            <div className="custom-select-add-row">
              <input
                type="text"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAdd();
                  }
                }}
                placeholder={addPlaceholder}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleAdd}
              >
                <Plus size={13} /> Add
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
