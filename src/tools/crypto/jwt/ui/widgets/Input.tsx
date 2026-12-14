import { FileInput, RotateCcw } from 'lucide-react';
import './Input.css';

type InputProps = {
  value: string;
  label: string;
  placeholder: string;
  onChange: (value: string) => void;
  onClear: () => void;
};

export function Input({ value, label, placeholder, onChange, onClear }: InputProps) {
  return (
    <section className="jwt-panel">
      <div className="jwt-panel-heading">
        <div className="jwt-panel-label">
          <FileInput size={14} /> {label}
        </div>
        <button className="jwt-small-tool" title="Clear input" aria-label="Clear input" onClick={onClear}>
          <RotateCcw size={13} />
        </button>
      </div>
      <textarea
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
      <div className="jwt-panel-status">
        <span>{new Intl.NumberFormat().format(new Blob([value]).size)} bytes</span>
        <span>UTF-8</span>
      </div>
    </section>
  );
}
