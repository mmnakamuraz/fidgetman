import { useRef, useState } from 'react';
import { InfoCallout } from '../../../../components/InfoCallout';
import { SystemStatus } from '../../../../components/SystemStatus';
import { ToolTopBar } from '../../../../components/ToolTopBar';
import { decodeJwt, encodeJwt, type DecodedJwt, type JwtAlgorithm, type JwtMode } from '../core';
import { ControlPanel } from './widgets/ControlPanel';
import { Input } from './widgets/Input';
import { Output } from './widgets/Output';
import './View.css';

export function View() {
  const [mode, setMode] = useState<JwtMode>('decode');
  const [algorithm, setAlgorithm] = useState<JwtAlgorithm>('HS256');
  const [secret, setSecret] = useState('');
  const [input, setInput] = useState('');
  const [token, setToken] = useState('');
  const [decoded, setDecoded] = useState<DecodedJwt | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const requestId = useRef(0);

  async function run() {
    const request = ++requestId.current;
    if (!input.trim()) {
      setBusy(false);
      setError(mode === 'decode' ? 'Paste a JWT to decode.' : 'Enter a JSON payload to sign.');
      setToken('');
      setDecoded(null);
      return;
    }

    setBusy(true);
    setError('');
    setToken('');
    setDecoded(null);
    setCopied(false);

    try {
      if (mode === 'decode') {
        setDecoded(decodeJwt(input.trim()));
      } else {
        setToken(await encodeJwt(input, secret, algorithm));
      }
    } catch (processError) {
      if (request === requestId.current) {
        setError(processError instanceof Error ? processError.message : 'Unable to process this JWT.');
      }
    } finally {
      if (request === requestId.current) setBusy(false);
    }
  }

  function invalidateResult() {
    requestId.current += 1;
    setBusy(false);
    setToken('');
    setDecoded(null);
    setError('');
    setCopied(false);
  }

  function clear() {
    invalidateResult();
    setInput('');
  }

  function updateInput(value: string) {
    invalidateResult();
    setInput(value);
  }

  function updateAlgorithm(value: JwtAlgorithm) {
    invalidateResult();
    setAlgorithm(value);
  }

  function updateSecret(value: string) {
    invalidateResult();
    setSecret(value);
  }

  async function copyOutput() {
    const value =
      token ||
      (decoded
        ? JSON.stringify(
            {
              header: decoded.header,
              payload: decoded.payload,
              signature: decoded.signature,
              algorithm: decoded.algorithm,
            },
            null,
            2,
          )
        : '');
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError('Clipboard access is unavailable. Select and copy the result manually.');
    }
  }

  return (
    <div className="jwt-view">
      <ToolTopBar section="Crypto" tool="JWT" />
      <main className="jwt-main">
        <div className="jwt-title-row">
          <div>
            <div className="jwt-eyebrow">CRYPTO TOOL</div>
            <h1>JWT</h1>
            <p>Decode JSON Web Tokens or create new HMAC-signed tokens.</p>
          </div>
        </div>
        <ControlPanel
          mode={mode}
          algorithm={algorithm}
          secret={secret}
          busy={busy}
          onModeChange={(nextMode) => {
            requestId.current += 1;
            setBusy(false);
            setMode(nextMode);
            setError('');
            setToken('');
            setDecoded(null);
            setCopied(false);
            setInput('');
          }}
          onAlgorithmChange={updateAlgorithm}
          onSecretChange={updateSecret}
          onRun={run}
        />
        <div className="jwt-editor-grid">
          <Input
            value={input}
            label={mode === 'decode' ? 'JWT input' : 'JSON payload'}
            placeholder={
              mode === 'decode'
                ? 'Paste a JWT (header.payload.signature)…'
                : '{\n  "sub": "1234567890",\n  "name": "Jane Doe"\n}'
            }
            onChange={updateInput}
            onClear={clear}
          />
          <Output token={token} decoded={decoded} error={error} copied={copied} onCopy={copyOutput} />
        </div>
        <InfoCallout title="Decode does not verify signatures">
          Decoding only reads the JWT header and payload; it does not prove that a token is authentic. Encoding signs
          locally with HMAC-SHA-256, HMAC-SHA-384, or HMAC-SHA-512. Treat pasted tokens and signing secrets as
          sensitive.
        </InfoCallout>
      </main>
      <footer className="jwt-footer">
        <SystemStatus />
        <span>FIDGETMAN · BUILT FOR DEVELOPERS</span>
      </footer>
    </div>
  );
}
