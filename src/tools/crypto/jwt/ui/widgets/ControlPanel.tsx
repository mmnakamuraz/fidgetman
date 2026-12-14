import { FileOutput } from 'lucide-react';
import { SelectField } from '../../../../../components/SelectField';
import { JWT_ALGORITHMS, type JwtAlgorithm, type JwtMode } from '../../core';
import './ControlPanel.css';

const modeOptions = [
  { value: 'decode', label: 'Decode' },
  { value: 'encode', label: 'Encode' },
] as const;

type ControlPanelProps = {
  mode: JwtMode;
  algorithm: JwtAlgorithm;
  secret: string;
  busy: boolean;
  onModeChange: (mode: JwtMode) => void;
  onAlgorithmChange: (algorithm: JwtAlgorithm) => void;
  onSecretChange: (secret: string) => void;
  onRun: () => void;
};

export function ControlPanel({
  mode,
  algorithm,
  secret,
  busy,
  onModeChange,
  onAlgorithmChange,
  onSecretChange,
  onRun,
}: ControlPanelProps) {
  return (
    <section className="jwt-controls">
      <div className="jwt-control-block">
        <SelectField
          value={mode}
          options={modeOptions}
          onChange={onModeChange}
          ariaLabel="JWT operation"
          label="OPERATION"
        />
      </div>
      {mode === 'encode' && (
        <>
          <div className="jwt-control-block">
            <SelectField
              value={algorithm}
              options={JWT_ALGORITHMS.map((item) => ({ value: item, label: item }))}
              onChange={onAlgorithmChange}
              ariaLabel="JWT signing algorithm"
              label="SIGNING ALGORITHM"
            />
          </div>
          <label className="jwt-secret-field">
            <span>HMAC SECRET</span>
            <input
              type="password"
              value={secret}
              onChange={(event) => onSecretChange(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              aria-label="HMAC secret"
              placeholder="Enter signing secret"
            />
          </label>
        </>
      )}
      <button className="jwt-run-button" onClick={onRun} disabled={busy}>
        <FileOutput size={13} />
        {busy ? 'Signing…' : mode === 'encode' ? 'Sign JWT' : 'Decode JWT'}
      </button>
    </section>
  );
}
