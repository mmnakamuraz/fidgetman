import { Check, Clipboard, FileOutput } from 'lucide-react';
import type { DecodedJwt } from '../../core';
import './Output.css';

type OutputProps = {
  token: string;
  decoded: DecodedJwt | null;
  error: string;
  copied: boolean;
  onCopy: () => void;
};

export function Output({ token, decoded, error, copied, onCopy }: OutputProps) {
  return (
    <section className="jwt-panel jwt-result-panel">
      <div className="jwt-panel-heading">
        <div className="jwt-panel-label">
          <FileOutput size={14} /> {token ? 'Signed JWT' : decoded ? 'Decoded JWT' : 'JWT result'}
        </div>
        <button
          className="jwt-small-tool"
          title="Copy result"
          aria-label="Copy result"
          onClick={onCopy}
          disabled={!token && !decoded}
        >
          {copied ? <Check size={13} /> : <Clipboard size={13} />}
        </button>
      </div>
      <div className="jwt-result-body">
        {error ? (
          <div className="jwt-error">
            <strong>Unable to process JWT</strong>
            <span>{error}</span>
          </div>
        ) : decoded ? (
          <pre>
            {JSON.stringify(
              {
                header: decoded.header,
                payload: decoded.payload,
                signature: decoded.signature,
                algorithm: decoded.algorithm,
              },
              null,
              2,
            )}
          </pre>
        ) : token ? (
          <pre>{token}</pre>
        ) : (
          <div className="jwt-empty">
            <strong>Your JWT details will appear here</strong>
            <span>Paste a token to decode or enter a payload to encode.</span>
          </div>
        )}
      </div>
      <div className="jwt-panel-status">
        <span>{error ? 'ERROR' : decoded ? 'TOKEN DECODED' : token ? 'TOKEN READY' : 'AWAITING INPUT'}</span>
        <span>{new Intl.NumberFormat().format(new Blob([decoded ? JSON.stringify(decoded) : token]).size)} bytes</span>
        <span>{copied ? 'Copied' : decoded ? decoded.algorithm : 'JWT'}</span>
      </div>
    </section>
  );
}
