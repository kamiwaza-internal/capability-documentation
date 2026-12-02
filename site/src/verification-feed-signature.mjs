export const signingKey = {
  kty: 'EC', crv: 'P-256',
  x: 'C9HqzVbsyG3BDMSW6M9QpS75XagTbIBcvBXb7B_tYjQ',
  y: 'LtK5xYldc3vVvNJ5Qp5kIow2to_RC5VKLkqICGEeMLk',
};

export function feedMessage(path, record) {
  return new TextEncoder().encode(JSON.stringify([path, record]));
}

export async function verifiedFeedRecord(path, envelope, publicKey = signingKey) {
  const {record, signature} = envelope ?? {};
  if (!record || typeof signature !== 'string' || !/^[A-Za-z0-9+/]{86}==$/.test(signature)) {
    throw new Error('Verification feed signature is missing');
  }
  const key = await crypto.subtle.importKey('jwk', publicKey, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['verify']);
  const bytes = Uint8Array.from(atob(signature), character => character.charCodeAt(0));
  if (!await crypto.subtle.verify({name: 'ECDSA', hash: 'SHA-256'}, key, bytes, feedMessage(path, record))) {
    throw new Error('Verification feed signature is invalid');
  }
  return record;
}
