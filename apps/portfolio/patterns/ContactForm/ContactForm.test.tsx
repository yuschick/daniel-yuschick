import { contact } from '@portfolio-content/contact';
import {
  type ContactSubject,
  contactSubjects,
} from '@portfolio-content/contact-subjects';
import { CONTACT_EMAIL } from '@portfolio-content/site';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Announcer } from '@dy/react';

import { ContactForm } from './ContactForm';
import type { ContactFormAction, ContactFormState } from './ContactForm.types';

const { errors, failed, labels, sent } = contact.form;
const VALUES = {
  email: 'romero@example.com',
  message: 'Could you bring the zombies?',
  subject: 'speaking',
};
const action = vi.fn<ContactFormAction>();

function renderForm({
  initialSubject,
}: { initialSubject?: ContactSubject } = {}) {
  return render(
    <Announcer>
      <ContactForm
        action={action}
        content={contact.form}
        initialSubject={initialSubject}
        subjects={contactSubjects}
      />
    </Announcer>,
  );
}

function getFields() {
  return {
    email: screen.getByLabelText<HTMLInputElement>(labels.email),
    message: screen.getByLabelText<HTMLTextAreaElement>(labels.message),
    subject: screen.getByLabelText<HTMLSelectElement>(labels.subject),
  };
}

function getButton() {
  return screen.getByRole('button');
}

function type({ element, value }: { element: HTMLElement; value: string }) {
  fireEvent.change(element, { target: { value } });
}

/** Fills every field with a valid answer. */
function fill() {
  const { email, message, subject } = getFields();

  type({ element: email, value: VALUES.email });
  type({ element: subject, value: VALUES.subject });
  type({ element: message, value: VALUES.message });
}

/** Submits with the Button, and lets an action that has settled finish. */
async function submit() {
  await act(async () => {
    fireEvent.click(getButton());
    await Promise.resolve();
  });
}

/** Makes the action wait until `settle` is called. */
function holdAction() {
  let resolveAction: ((state: ContactFormState) => void) | undefined;
  const promise = new Promise<ContactFormState>((resolve) => {
    resolveAction = resolve;
  });

  action.mockReturnValue(promise);

  return async function settle() {
    await act(async () => {
      resolveAction?.({ status: 'sent' });
      await promise;
    });
  };
}

async function expectAnnounced({
  politeness,
  text,
}: {
  politeness: 'assertive' | 'polite';
  text: string;
}) {
  await waitFor(() => {
    expect(
      document.querySelector(`[aria-live="${politeness}"]`)?.textContent,
    ).toBe(text);
  });
}

describe('ContactForm', () => {
  beforeEach(() => {
    action.mockReset();
  });

  describe('default', () => {
    it('starts empty, and never shows a hint (D7)', () => {
      renderForm();

      const { email, message, subject } = getFields();

      expect(email.value).toBe('');
      expect(subject.value).toBe('');
      expect(message.value).toBe('');

      type({ element: subject, value: 'writing' });

      expect(subject.value).toBe('writing');
      expect(message.hasAttribute('aria-describedby')).toBe(false);
    });

    it('arrives with its subject and a hint that follows the select (D6, D7)', () => {
      renderForm({ initialSubject: 'accessibility' });

      const { message, subject } = getFields();

      expect(subject.value).toBe('accessibility');
      expect(screen.getByText(contactSubjects.accessibility.hint).id).toBe(
        message.getAttribute('aria-describedby'),
      );

      type({ element: subject, value: 'work' });

      expect(screen.getByText(contactSubjects.work.hint).id).toBe(
        message.getAttribute('aria-describedby'),
      );
      expect(screen.queryByText(contactSubjects.accessibility.hint)).toBeNull();
    });

    it('lists every subject, in order (D6)', () => {
      renderForm();

      expect(
        screen.getAllByRole('option').map(({ textContent }) => textContent),
      ).toEqual(Object.values(contactSubjects).map(({ label }) => label));
    });

    it('hides the honeypot from everyone (D15)', () => {
      const { container } = renderForm();

      expect(
        container.querySelector('input[name="website"]')?.closest('[hidden]'),
      ).toBeTruthy();
      expect(screen.getAllByRole('textbox')).toHaveLength(2);
    });
  });

  describe('invalid', () => {
    it('shows every problem in our words, focuses the first and sends nothing (D11)', async () => {
      renderForm();
      await submit();

      expect(screen.getByText(errors.email.empty)).toBeDefined();
      expect(screen.getByText(errors.subject.empty)).toBeDefined();
      expect(screen.getByText(errors.message.empty)).toBeDefined();
      expect(document.activeElement).toBe(getFields().email);
      expect(action).not.toHaveBeenCalled();
    });

    it('focuses the first field with a problem, not the first field (D11)', async () => {
      renderForm();
      type({ element: getFields().email, value: VALUES.email });
      await submit();

      expect(document.activeElement).toBe(getFields().subject);
    });

    it("prevents the browser's own bubble (D11)", () => {
      renderForm();

      const invalidEvent = new Event('invalid', { cancelable: true });

      act(() => {
        getFields().email.dispatchEvent(invalidEvent);
      });

      expect(invalidEvent.defaultPrevented).toBe(true);
    });

    it('flags nothing before the first submit, then keeps each message current (D11)', async () => {
      renderForm();

      const { email } = getFields();

      type({ element: email, value: 'romero' });

      expect(screen.queryByText(errors.email.malformed)).toBeNull();

      await submit();

      expect(screen.getByText(errors.email.malformed)).toBeDefined();

      type({ element: email, value: '' });

      expect(screen.getByText(errors.email.empty)).toBeDefined();

      type({ element: email, value: VALUES.email });

      expect(email.hasAttribute('aria-invalid')).toBe(false);
      expect(screen.getByText(errors.subject.empty)).toBeDefined();
    });

    it("shows the server's errors with the same focus, keeping what was typed (D11)", async () => {
      action.mockResolvedValue({
        errors: { message: errors.message.empty },
        status: 'invalid',
        values: { ...VALUES, message: '' },
      });
      renderForm();
      fill();
      type({ element: getFields().message, value: '  ' });
      await submit();

      expect(screen.getByText(errors.message.empty)).toBeDefined();
      expect(document.activeElement).toBe(getFields().message);
      expect(getFields().email.value).toBe(VALUES.email);
    });
  });

  describe('pending', () => {
    it('holds the pending label from the start, so the Button keeps its width (button D79)', () => {
      renderForm();

      const button = getButton();

      expect(button.textContent).toContain(labels.submit);
      expect(button.textContent).toContain(labels.pending);
    });

    it('puts the fields out of reach and moves focus to the Button (D10)', async () => {
      const settle = holdAction();

      renderForm();
      fill();
      getFields().email.focus();
      await submit();

      const button = getButton();

      expect(getFields().email.closest('[inert]')).not.toBeNull();
      expect(button.closest('[inert]')).toBeNull();
      expect(button.textContent).toContain(labels.pending);
      expect(button.getAttribute('aria-disabled')).toBe('true');
      expect(document.activeElement).toBe(button);

      await settle();
    });

    it('sends what was typed, once (D10)', async () => {
      const settle = holdAction();

      renderForm();
      fill();
      await submit();
      await submit();

      const form = getFields().email.form;

      await act(async () => {
        if (form) {
          fireEvent.submit(form);
        }

        await Promise.resolve();
      });

      expect(action).toHaveBeenCalledTimes(1);
      expect(Object.fromEntries(action.mock.calls[0]?.[1] ?? [])).toEqual({
        ...VALUES,
        website: '',
      });

      await settle();
    });
  });

  describe('failed', () => {
    it.each([
      {
        reason: 'the action says so',
        result: () => Promise.resolve({ status: 'failed', values: VALUES }),
      },
      {
        reason: 'the action rejects',
        result: () => Promise.reject(new Error('Failed to fetch')),
      },
    ] satisfies {
      reason: string;
      result: () => Promise<ContactFormState>;
    }[])('keeps everything typed when $reason (D10)', async ({ result }) => {
      action.mockImplementation(result);
      renderForm();
      fill();
      await submit();

      const { email, message, subject } = getFields();

      expect(screen.getByRole('group', { name: failed.title })).toBeDefined();
      expect(email.value).toBe(VALUES.email);
      expect(subject.value).toBe(VALUES.subject);
      expect(message.value).toBe(VALUES.message);
      expect(email.closest('[inert]')).toBeNull();
      expect(document.activeElement).toBe(getButton());
      expect(
        screen.getByRole('link', { name: CONTACT_EMAIL }).getAttribute('href'),
      ).toBe(`mailto:${CONTACT_EMAIL}`);
      await expectAnnounced({
        politeness: 'assertive',
        text: `Your message didn’t send. Everything you wrote is still here, so please try again. If it keeps failing, email me at ${CONTACT_EMAIL}.`,
      });
    });

    it('drops the notice on the next submit (D10)', async () => {
      action.mockResolvedValueOnce({ status: 'failed', values: VALUES });
      renderForm();
      fill();
      await submit();

      const settle = holdAction();

      await submit();

      expect(action).toHaveBeenCalledTimes(2);
      expect(screen.queryByRole('group', { name: failed.title })).toBeNull();

      await settle();
    });

    it('drops the notice on a submit the browser turns away too (D10, D11)', async () => {
      action.mockResolvedValueOnce({ status: 'failed', values: VALUES });
      renderForm();
      fill();
      await submit();
      type({ element: getFields().email, value: '' });
      await submit();

      expect(action).toHaveBeenCalledTimes(1);
      expect(screen.getByText(errors.email.empty)).toBeDefined();
      expect(screen.queryByRole('group', { name: failed.title })).toBeNull();
    });
  });

  describe('sent', () => {
    it('replaces the form with a notice that takes focus, and announces its text (D10, D14)', async () => {
      action.mockResolvedValue({ status: 'sent' });
      renderForm();
      fill();
      await submit();

      expect(screen.queryByRole('button')).toBeNull();
      expect(document.activeElement).toBe(
        screen.getByRole('group', { name: sent.title }),
      );
      await expectAnnounced({
        politeness: 'polite',
        text: 'Thanks for reaching out. It’s in my inbox, and I’ll write back to the email address you gave me.',
      });
    });
  });
});
