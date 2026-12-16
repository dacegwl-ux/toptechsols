import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuoteForm } from './QuoteForm.jsx';
import { renderWithSite } from '../../test/fixtures.jsx';

const ok = (status, body) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });

async function fillValid(user) {
  await user.type(screen.getByLabelText(/Your Name/), 'Muhammad Ali');
  await user.type(screen.getByLabelText(/Email Address/), 'ali@email.com');
  await user.selectOptions(screen.getByLabelText(/Project Type/), 'Website Development');
  await user.type(screen.getByLabelText(/Project Details/), 'I need a website for my restaurant with a menu.');
}

describe('QuoteForm', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });
  afterEach(() => vi.restoreAllMocks());

  it('has labelled required and optional fields and links to the privacy notice', () => {
    renderWithSite(<QuoteForm />);
    expect(screen.getByLabelText(/Your Name/)).toBeRequired();
    expect(screen.getByLabelText(/Email Address/)).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText(/Phone Number/)).not.toBeRequired();
    expect(screen.getByLabelText(/Budget Range/)).not.toBeRequired();
    expect(
      within(screen.getByLabelText(/Budget Range/))
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Select budget range', 'Not sure yet', 'Under $500']);
    expect(screen.getByRole('link', { name: 'Privacy Notice' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByRole('button', { name: /Get My Free Quote/ })).toBeEnabled();
  });

  it('shows an error summary and marks fields invalid without calling the API', async () => {
    const user = userEvent.setup();
    renderWithSite(<QuoteForm />);
    await user.type(screen.getByLabelText(/Email Address/), 'not-an-email');
    await user.click(screen.getByRole('button', { name: /Get My Free Quote/ }));
    const alert = await screen.findByRole('alert', {}, { timeout: 5000 });
    expect(alert).toHaveTextContent('Please fix these 4 fields');
    expect(alert).toHaveFocus();
    expect(screen.getByLabelText(/Email Address/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/Email Address/)).toHaveAccessibleDescription(/valid email/i);
    expect(screen.getByLabelText(/Email Address/)).toHaveValue('not-an-email'); // input kept
    expect(fetch).not.toHaveBeenCalled();
  });

  it('submits valid data as JSON with an idempotency key and shows the success state', async () => {
    fetch.mockReturnValue(ok(201, { data: { received: true }, error: null, meta: null }));
    const user = userEvent.setup();
    renderWithSite(<QuoteForm />, { route: '/contact' });
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /Get My Free Quote/ }));
    expect(await screen.findByRole('status', {}, { timeout: 5000 })).toHaveTextContent('Request received');
    expect(screen.getByRole('status')).toHaveTextContent('Thank you — your request has been received.');
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('/api/quotes');
    expect(init.method).toBe('POST');
    expect(init.headers['Idempotency-Key']).toMatch(/^[A-Za-z0-9_-]{16,}$/);
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ fullName: 'Muhammad Ali', email: 'ali@email.com', projectType: 'Website Development', website: '', sourcePath: '/contact' });
    expect(typeof body.elapsedMs).toBe('number');
  });

  it('keeps what the visitor typed when the server fails, and shows server-side field errors', async () => {
    const user = userEvent.setup();
    renderWithSite(<QuoteForm />);
    await fillValid(user);

    fetch.mockImplementationOnce(() => Promise.reject(new TypeError('network down')));
    await user.click(screen.getByRole('button', { name: /Get My Free Quote/ }));
    expect(await screen.findByText(/could not be sent/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Your Name/)).toHaveValue('Muhammad Ali');
    expect(screen.getByLabelText(/Project Details/)).toHaveValue('I need a website for my restaurant with a menu.');

    fetch.mockReturnValueOnce(ok(429, { data: null, error: { code: 'rate_limited', message: 'Too many requests. Please wait a few minutes and try again.' } }));
    await user.click(screen.getByRole('button', { name: /Get My Free Quote/ }));
    expect(await screen.findByText(/Too many requests/)).toBeInTheDocument();

    fetch.mockReturnValueOnce(ok(422, { data: null, error: { code: 'validation_error', message: 'x', details: { fields: { email: 'Enter a valid email address.' } } } }));
    await user.click(screen.getByRole('button', { name: /Get My Free Quote/ }));
    await waitFor(() => expect(screen.getByLabelText(/Email Address/)).toHaveAttribute('aria-invalid', 'true'));
    expect(screen.getByLabelText(/Email Address/)).toHaveValue('ali@email.com');
    // The same idempotency key is reused for retries of the same submission.
    const keys = fetch.mock.calls.map(([, init]) => init.headers['Idempotency-Key']);
    expect(new Set(keys).size).toBe(1);
  });

  it('hides the honeypot from assistive technology and keyboard users', () => {
    renderWithSite(<QuoteForm />);
    const trap = document.querySelector('input[name="website"]');
    expect(trap).toHaveAttribute('tabindex', '-1');
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
