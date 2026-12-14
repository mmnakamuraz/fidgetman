export type Encoding = 'base64' | 'base64url' | 'urlencode';
export type Mode = 'encode' | 'decode';

function encodeBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  const chunkSize = 0x8000;

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }

  return btoa(binary);
}

function encodeBase64Url(input: string): string {
  return encodeBase64(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64(input: string): string {
  const normalized = input.replace(/[\t\n\f\r ]/g, '');
  if (
    normalized.length % 4 !== 0 ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(normalized)
  ) {
    throw new Error('Input is not valid Base64. Check the characters and padding.');
  }

  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Base64 input does not contain valid UTF-8 text.');
  }
}

function decodeBase64Url(input: string): string {
  const normalized = input.replace(/[\t\n\f\r ]/g, '');
  if (!/^[A-Za-z0-9_-]*={0,2}$/.test(normalized)) {
    throw new Error('Input is not valid Base64URL. Check the characters and padding.');
  }

  const unpadded = normalized.replace(/=+$/, '');
  const paddingLength = normalized.length - unpadded.length;
  if (
    unpadded.length % 4 === 1 ||
    (paddingLength > 0 && (normalized.length % 4 !== 0 || paddingLength !== (4 - (unpadded.length % 4)) % 4))
  ) {
    throw new Error('Input is not valid Base64URL. Check the characters and padding.');
  }

  const base64 = unpadded.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (unpadded.length % 4)) % 4);
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Base64URL input does not contain valid UTF-8 text.');
  }
}

export function transformEncoding(input: string, encoding: Encoding, mode: Mode): string {
  if (encoding === 'urlencode') {
    return mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input);
  }

  if (encoding === 'base64url') {
    return mode === 'encode' ? encodeBase64Url(input) : decodeBase64Url(input);
  }

  return mode === 'encode' ? encodeBase64(input) : decodeBase64(input);
}
