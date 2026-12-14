import { describe, expect, it } from 'vitest';
import { decodeJwt, encodeJwt } from './core';

function base64Url(value: string): string {
  return btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

describe('JWT', () => {
  it('encodes a payload as a signed JWT and decodes its contents', async () => {
    const token = await encodeJwt('{"sub":"123","admin":true}', 'local-secret', 'HS256');
    const decoded = decodeJwt(token);

    expect(decoded.header).toEqual({ alg: 'HS256', typ: 'JWT' });
    expect(decoded.payload).toEqual({ sub: '123', admin: true });
    expect(decoded.signature).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decoded.algorithm).toBe('HS256');
  });

  it('decodes an unsigned JWT and identifies the missing algorithm', () => {
    const token = `${base64Url('{"typ":"JWT"}')}.${base64Url('{"sub":"guest"}')}.`;

    expect(decodeJwt(token)).toEqual({
      header: { typ: 'JWT' },
      payload: { sub: 'guest' },
      signature: '',
      algorithm: 'Unknown',
    });
  });

  it('rejects malformed JWTs and non-object JSON', () => {
    expect(() => decodeJwt('not-a-jwt')).toThrow('exactly three');
    expect(() => decodeJwt(`${base64Url('[]')}.${base64Url('{}')}.sig`)).toThrow('header must be a JSON object');
    expect(() => decodeJwt(`${base64Url('{}')}.${base64Url('{}')}.AB`)).toThrow('signature is not valid Base64URL');
    expect(() => decodeJwt(`${base64Url('{}')}.${base64Url('{}')}.!`)).toThrow('signature is not valid Base64URL');
  });

  it('requires a secret and a JSON object payload when encoding', async () => {
    await expect(encodeJwt('{}', '', 'HS256')).rejects.toThrow('secret');
    await expect(encodeJwt('{}', '   ', 'HS256')).rejects.toThrow('secret');
    await expect(encodeJwt('[]', 'secret', 'HS256')).rejects.toThrow('payload must be a JSON object');
  });
});
