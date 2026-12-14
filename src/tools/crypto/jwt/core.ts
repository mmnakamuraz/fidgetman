export const JWT_ALGORITHMS = ['HS256', 'HS384', 'HS512'] as const;

export type JwtAlgorithm = (typeof JWT_ALGORITHMS)[number];
export type JwtMode = 'decode' | 'encode';
export type JwtJsonObject = Record<string, unknown>;

export type DecodedJwt = {
  header: JwtJsonObject;
  payload: JwtJsonObject;
  signature: string;
  algorithm: string;
};

const WEB_CRYPTO_HASH: Record<JwtAlgorithm, string> = {
  HS256: 'SHA-256',
  HS384: 'SHA-384',
  HS512: 'SHA-512',
};

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }

  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(segment: string, label: string): string {
  if (!/^[A-Za-z0-9_-]*$/.test(segment) || segment.length % 4 === 1) {
    throw new Error(`JWT ${label} is not valid Base64URL.`);
  }

  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (segment.length % 4)) % 4);
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const canonical = encodeBase64Url(bytes);
  if (canonical !== segment) throw new Error(`JWT ${label} is not valid Base64URL.`);

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error(`JWT ${label} does not contain valid UTF-8 text.`);
  }
}

function parseJsonObject(value: string, label: string): JwtJsonObject {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(`${label} must be valid JSON.`);
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`${label} must be a JSON object.`);
  }

  return parsed as JwtJsonObject;
}

export async function encodeJwt(payloadInput: string, secret: string, algorithm: JwtAlgorithm): Promise<string> {
  if (!secret.trim()) throw new Error('Enter a secret to sign the JWT.');
  const payload = parseJsonObject(payloadInput, 'JWT payload');
  const header = { alg: algorithm, typ: 'JWT' };
  const encoder = new TextEncoder();
  const encodedHeader = encodeBase64Url(encoder.encode(JSON.stringify(header)));
  const encodedPayload = encodeBase64Url(encoder.encode(JSON.stringify(payload)));
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const subtle = globalThis.crypto?.subtle;

  if (!subtle) throw new Error('Web Crypto is unavailable in this environment.');

  const key = await subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: WEB_CRYPTO_HASH[algorithm] },
    false,
    ['sign'],
  );
  const signature = await subtle.sign('HMAC', key, encoder.encode(signingInput));

  return `${signingInput}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export function decodeJwt(token: string): DecodedJwt {
  const segments = token.split('.');
  if (segments.length !== 3) throw new Error('JWT must contain exactly three dot-separated parts.');

  const header = parseJsonObject(decodeBase64Url(segments[0], 'header'), 'JWT header');
  const payload = parseJsonObject(decodeBase64Url(segments[1], 'payload'), 'JWT payload');
  if (segments[2]) {
    if (!/^[A-Za-z0-9_-]+$/.test(segments[2]) || segments[2].length % 4 === 1) {
      throw new Error('JWT signature is not valid Base64URL.');
    }

    try {
      const encodedSignature = segments[2].replace(/-/g, '+').replace(/_/g, '/');
      const binarySignature = atob(encodedSignature + '='.repeat((4 - (encodedSignature.length % 4)) % 4));
      const signatureBytes = Uint8Array.from(binarySignature, (character) => character.charCodeAt(0));
      if (encodeBase64Url(signatureBytes) !== segments[2]) {
        throw new Error('JWT signature is not valid Base64URL.');
      }
    } catch {
      throw new Error('JWT signature is not valid Base64URL.');
    }
  }

  return {
    header,
    payload,
    signature: segments[2],
    algorithm: typeof header.alg === 'string' ? header.alg : 'Unknown',
  };
}
