import test from 'node:test';
import assert from 'node:assert/strict';
import { supportBrand, validateChatFields, readLimitedBody, sameChatOrigin, waitForChatAnswer } from '../src/lib/supportChat.js';

test('chat only accepts the configured website origin', () => {
  assert.equal(sameChatOrigin(new Request('https://zaxcode.com/api/chat', { headers: { Origin: 'https://zaxcode.com' } }), 'https://zaxcode.com'), true);
  assert.equal(sameChatOrigin(new Request('https://zaxcode.com/api/chat', { headers: { Origin: 'https://evil.test' } }), 'https://zaxcode.com'), false);
  assert.equal(sameChatOrigin(new Request('https://zaxcode.com/api/chat'), 'https://zaxcode.com'), false);
});

test('the configured backend domain selects the brand', () => {
  assert.equal(supportBrand('https://api.zaxcode.com', 'glifnode'), 'zaxcode');
  assert.equal(supportBrand('https://api.glifnode.com', 'zaxcode'), 'glifnode');
  assert.equal(supportBrand('http://host.docker.internal:97', 'zaxcode'), 'zaxcode');
  assert.equal(supportBrand('http://localhost:97', 'glifnode'), 'glifnode');
  assert.equal(supportBrand('https://unknown.example', 'zaxcode'), null);
});

test('only one bounded question or audio file is accepted', () => {
  const file = { size: 100, type: 'audio/mpeg' };
  assert.equal(validateChatFields('hello', null, ''), null);
  assert.equal(validateChatFields('', file, ''), null);
  assert.ok(validateChatFields('hello', file, ''));
  assert.ok(validateChatFields('', null, ''));
  assert.ok(validateChatFields('আ'.repeat(1000), null, ''));
  assert.ok(validateChatFields('', { size: 9 * 1024 * 1024, type: 'audio/mpeg' }, ''));
  assert.ok(validateChatFields('', { size: 100, type: 'application/pdf' }, ''));
  assert.ok(validateChatFields('hello', null, 'x'.repeat(2049)));
});

test('streamed bodies are bounded even without content-length', async () => {
  const body = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(9)); controller.close(); } });
  const request = new Request('https://zaxcode.com/api/chat', { method: 'POST', body, duplex: 'half' });
  await assert.rejects(() => readLimitedBody(request, 8), RangeError);
});

test('valid request body remains intact', async () => {
  const request = new Request('https://zaxcode.com/api/chat', { method: 'POST', body: 'hello' });
  assert.equal(new TextDecoder().decode(await readLimitedBody(request, 8)), 'hello');
});


test('queued questions are polled until a durable answer is ready', async () => {
  const original = globalThis.fetch;
  const states = ['queued', 'processing', 'completed'];
  const observed = [];
  globalThis.fetch = async () => Response.json({ status: states.shift(), question: 'Hello', answer: 'Hi' });
  try {
    const result = await waitForChatAnswer({ request_id: 'ticket', conversation: 'session' }, { pollDelay: 0, onStatus: value => observed.push(value) });
    assert.equal(result.answer, 'Hi');
    assert.deepEqual(observed, ['queued', 'processing']);
  } finally { globalThis.fetch = original; }
});

test('temporary failures preserve the queued request and a failed job surfaces its message', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => ++calls === 1 ? Response.json({}, { status: 503 }) : Response.json({ status: 'failed', message: 'Please retry your question.' });
  try {
    await assert.rejects(() => waitForChatAnswer({ request_id: 'ticket', conversation: 'session' }, { pollDelay: 0 }), /Please retry your question/);
    assert.equal(calls, 2);
  } finally { globalThis.fetch = original; }
});

test('polling respects cancellation', async () => {
  const original = globalThis.fetch;
  const controller = new AbortController();
  globalThis.fetch = async () => Response.json({ status: 'queued' });
  try {
    await assert.rejects(() => waitForChatAnswer({ request_id: 'ticket', conversation: 'session' }, { signal: controller.signal, onStatus: () => controller.abort() }), { name: 'AbortError' });
  } finally { globalThis.fetch = original; }
});
