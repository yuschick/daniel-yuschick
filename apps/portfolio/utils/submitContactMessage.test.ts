import { contact } from '@portfolio-content/contact';
import { CONTACT_EMAIL } from '@portfolio-content/site';
import type { ContactErrors } from '@portfolio-patterns/ContactForm/ContactForm.types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { submitContactMessage } from './submitContactMessage';

const { errors } = contact.form;
const VALUES = {
  email: 'romero@example.com',
  message: 'Could you bring the zombies?',
  subject: 'speaking',
};
const REPLY_TO = 'reply_to';
const fetchMock = vi.fn<typeof fetch>();

function submit(overrides: Partial<typeof VALUES> & { website?: string } = {}) {
  const formData = new FormData();

  for (const [name, value] of Object.entries({ ...VALUES, ...overrides })) {
    formData.set(name, value);
  }

  return submitContactMessage({ formData });
}

/** The JSON the one request carried. */
function sentBody(): unknown {
  const body = fetchMock.mock.calls[0]?.[1]?.body;

  return typeof body === 'string' ? JSON.parse(body) : undefined;
}

describe('submitContactMessage', () => {
  beforeEach(() => {
    vi.stubEnv('RESEND_API_KEY', 'test-key');
    vi.stubEnv('CONTACT_FROM', undefined);
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(Response.json({ id: 'email-id' }));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('emails the message to Daniel, and a reply goes to the visitor (D12)', async () => {
    await expect(submit()).resolves.toEqual({ status: 'sent' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.resend.com/emails');
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      headers: { authorization: 'Bearer test-key' },
      method: 'POST',
    });
    expect(sentBody()).toEqual({
      from: 'Portfolio Contact <onboarding@resend.dev>',
      [REPLY_TO]: VALUES.email,
      subject: 'Portfolio: Speaking',
      text: VALUES.message,
      to: CONTACT_EMAIL,
    });
  });

  it('sends from CONTACT_FROM once it is set (D12)', async () => {
    vi.stubEnv('CONTACT_FROM', 'contact@example.com');
    await submit();

    expect(sentBody()).toMatchObject({
      from: 'Portfolio Contact <contact@example.com>',
    });
  });

  it('trims what it sends (D11)', async () => {
    await submit({ email: ` ${VALUES.email} `, message: ' Hello\n' });

    expect(sentBody()).toMatchObject({
      [REPLY_TO]: VALUES.email,
      text: 'Hello',
    });
  });

  it.each([
    {
      expected: { email: errors.email.empty },
      overrides: { email: ' ' },
      problem: 'a blank address',
    },
    {
      expected: { email: errors.email.malformed },
      overrides: { email: 'romero' },
      problem: 'an address with no @',
    },
    {
      expected: { email: errors.email.malformed },
      overrides: { email: 'romero@example.com,ana@example.com' },
      problem: 'two addresses',
    },
    {
      expected: { email: errors.email.malformed },
      overrides: { email: 'romero@example.com\r\nBcc: ana@example.com' },
      problem: 'a line break that could add a header',
    },
    {
      expected: { email: errors.email.malformed },
      overrides: { email: 'romero\u0000@example.com' },
      problem: 'a control character',
    },
    {
      expected: { email: errors.email.malformed },
      overrides: { email: `${'a'.repeat(250)}@example.com` },
      problem: 'an address over 254 characters',
    },
    {
      expected: { subject: errors.subject.empty },
      overrides: { subject: '' },
      problem: 'no subject',
    },
    {
      expected: { subject: errors.subject.empty },
      overrides: { subject: 'toString' },
      problem: 'an unknown subject',
    },
    {
      expected: { message: errors.message.empty },
      overrides: { message: ' \n ' },
      problem: 'a message of only spaces',
    },
    {
      expected: { message: errors.message.tooLong },
      overrides: { message: 'a'.repeat(10_001) },
      problem: 'a message over 10,000 characters',
    },
  ] satisfies {
    expected: ContactErrors;
    overrides: Partial<typeof VALUES>;
    problem: string;
  }[])(
    'turns away $problem, and sends nothing (D11, D16)',
    async ({ expected, overrides }) => {
      await expect(submit(overrides)).resolves.toMatchObject({
        errors: expected,
        status: 'invalid',
      });
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('returns every error and what was typed at once (D13)', async () => {
    await expect(
      submit({ email: 'romero', message: '', subject: '' }),
    ).resolves.toEqual({
      errors: {
        email: errors.email.malformed,
        message: errors.message.empty,
        subject: errors.subject.empty,
      },
      status: 'invalid',
      values: { email: 'romero', message: '', subject: '' },
    });
  });

  it('accepts a message of exactly 10,000 characters (D16)', async () => {
    await expect(submit({ message: 'a'.repeat(10_000) })).resolves.toEqual({
      status: 'sent',
    });
  });

  it('treats missing fields and files as empty', async () => {
    const formData = new FormData();

    formData.set('message', new File(['text'], 'message.txt'));

    await expect(submitContactMessage({ formData })).resolves.toMatchObject({
      errors: { message: errors.message.empty },
      values: { email: '', message: '', subject: '' },
    });
  });

  it('tells a bot it was sent, and sends nothing (D15)', async () => {
    await expect(submit({ website: 'https://spam.example' })).resolves.toEqual({
      status: 'sent',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fails without a key (D12)', async () => {
    const writeLog = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

    vi.stubEnv('RESEND_API_KEY', undefined);

    await expect(submit()).resolves.toEqual({
      status: 'failed',
      values: VALUES,
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(writeLog).toHaveBeenCalledTimes(1);
  });

  it.each([
    {
      logged: '422',
      reason: 'the response is not OK',
      respond: () =>
        Promise.resolve(
          Response.json({ message: VALUES.email }, { status: 422 }),
        ),
    },
    {
      logged: 'TimeoutError',
      reason: 'it times out',
      respond: () =>
        Promise.reject(
          Object.assign(new Error(VALUES.message), { name: 'TimeoutError' }),
        ),
    },
  ])(
    'fails when $reason, and logs nothing a visitor typed (D12)',
    async ({ logged, respond }) => {
      const writeLog = vi.spyOn(process.stderr, 'write').mockReturnValue(true);

      fetchMock.mockImplementation(respond);

      await expect(submit()).resolves.toEqual({
        status: 'failed',
        values: VALUES,
      });

      const output = writeLog.mock.calls.flat().map(String).join(' ');

      expect(output).toContain(logged);
      expect(output).not.toContain(VALUES.email);
      expect(output).not.toContain(VALUES.message);
    },
  );

  it('gives up after 10 seconds (D12)', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout');

    await submit();

    expect(timeout).toHaveBeenCalledWith(10_000);
    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(
      timeout.mock.results[0]?.value,
    );
  });
});
