/** The checks FlooFIX runs in Validator::validate, for the demo on the home page. '|' stands in for SOH. */
export const tagNames: Record<string, string> = {
  8: 'BeginString', 9: 'BodyLength', 35: 'MsgType', 49: 'SenderCompID', 56: 'TargetCompID', 34: 'MsgSeqNum',
  52: 'SendingTime', 11: 'ClOrdID', 55: 'Symbol', 54: 'Side', 38: 'OrderQty', 40: 'OrdType', 44: 'Price', 10: 'CheckSum',
};
const headerTags = ['8', '9', '35', '49', '56', '34', '52'];
const bodyTags: Record<string, string[]> = {
  A: ['98', '108'],
  D: ['11', '55', '54', '38', '40'],
  8: ['37', '17', '39', '150', '55', '54', '38'],
};

const bytes = (text: string) => new TextEncoder().encode(text.replaceAll('|', '\x01'));
const checksum = (text: string) => bytes(text).reduce((sum, byte) => (sum + byte) % 256, 0);

export function validate(message: string) {
  const fields = message.split('|').filter(Boolean).map((part) => {
    const at = part.indexOf('=');
    return at < 0 ? { tag: part, value: '' } : { tag: part.slice(0, at), value: part.slice(at + 1) };
  });
  const find = (tag: string) => fields.find((field) => field.tag === tag)?.value;
  const errors: string[] = [];
  const name = (tag: string) => (tagNames[tag] ? `${tagNames[tag]} (${tag})` : `Tag ${tag}`);

  for (const tag of headerTags) if (find(tag) === undefined) errors.push(`${name(tag)} is missing`);

  const type = find('35');
  if (type !== undefined) {
    if (!bodyTags[type]) errors.push(`Message type ${type || '(empty)'} is unknown`);
    else for (const tag of bodyTags[type]) if (find(tag) === undefined) errors.push(`${name(tag)} is missing`);
  }

  const trailer = message.lastIndexOf('|10=') + 1;
  const length = /\|9=[^|]*\|/.exec(message);
  if (trailer && length) {
    const actual = bytes(message.slice(length.index + length[0].length, trailer)).length;
    if (Number(find('9')) !== actual) errors.push(`BodyLength says ${find('9') || 'nothing'}, counted ${actual}`);
  }

  if (!trailer) errors.push(`${name('10')} is missing`);
  else {
    const actual = checksum(message.slice(0, trailer));
    if (!/^\d+$/.test(find('10')!) || Number(find('10')) !== actual)
      errors.push(`CheckSum says ${find('10') || 'nothing'}, computed ${String(actual).padStart(3, '0')}`);
  }

  const seen = new Set<string>();
  for (const { tag } of fields) {
    if (seen.has(tag)) errors.push(`${name(tag)} appears twice`);
    seen.add(tag);
  }
  return { fields, errors };
}

/** Adds BeginString, BodyLength and CheckSum around a message body. */
export function seal(body: string) {
  const head = `8=FIX.4.4|9=${bytes(body).length}|${body}`;
  return `${head}10=${String(checksum(head)).padStart(3, '0')}|`;
}
