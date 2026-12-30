import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '../../../app/providers/AppProviders';
import i18n from '../../../i18n';
import { server } from '../../../mocks/server';
import { ForgotPasswordPage } from './ForgotPasswordPage';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';
import { ResetPasswordPage } from './ResetPasswordPage';
import { VerifyEmailPage } from './VerifyEmailPage';

function renderAt(initialEntry: string) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/app/dashboard" element={<div>Student Dashboard Target</div>} />
          <Route path="/app/welcome" element={<div>Student Welcome Target</div>} />
          <Route path="/admin" element={<div>Admin Dashboard Target</div>} />
          <Route path="/parent" element={<div>Parent Portal Target</div>} />
          <Route path="/reviewer" element={<div>Reviewer Portal Target</div>} />
        </Routes>
      </MemoryRouter>
    </AppProviders>,
  );
}

describe('Auth Pages (X1-X4)', () => {
  it('updates validation errors immediately when language changes', async () => {
    const previousLanguage = i18n.language;

    try {
      await i18n.changeLanguage('en');

      const user = userEvent.setup();
      renderAt('/login');

      await user.type(screen.getByLabelText(/email/i), 'invalid-email');
      await user.click(screen.getByRole('button', { name: /log in/i }));

      // English validation message
      expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();

      // Change language without submitting again
      await i18n.changeLanguage('ar');

      // Arabic validation message
      expect(await screen.findByText('اكتب إيميل صحيح.')).toBeInTheDocument();
    } finally {
      await i18n.changeLanguage(previousLanguage || 'en');
    }
  });
  it('updates API errors immediately when language changes', async () => {
    const previousLanguage = i18n.language;

    try {
      await i18n.changeLanguage('en');

      server.use(
        http.post('*/api/v1/auth/login', () =>
          HttpResponse.json({ code: 'INVALID_CREDENTIALS' }, { status: 401 }),
        ),
      );

      const user = userEvent.setup();
      renderAt('/login');

      await user.type(screen.getByLabelText(/email/i), 'test@codebac.eg');
      await user.type(
        screen.getByLabelText(/^password/i, { selector: 'input' }),
        'WrongPassword@123',
      );
      await user.click(screen.getByRole('button', { name: /log in/i }));

      expect(await screen.findByText('Incorrect email or password.')).toBeInTheDocument();

      await i18n.changeLanguage('ar');

      expect(await screen.findByText('الإيميل أو كلمة السر مش صح.')).toBeInTheDocument();
    } finally {
      await i18n.changeLanguage(previousLanguage || 'en');
    }
  });
  it('shows UNKNOWN_ERROR for an unmapped registration API error', async () => {
    const previousLanguage = i18n.language;

    try {
      await i18n.changeLanguage('en');

      server.use(
        http.post('*/api/v1/auth/register/student', () =>
          HttpResponse.json({ code: 'INTERNAL_ERROR' }, { status: 500 }),
        ),
      );

      const user = userEvent.setup();
      renderAt('/register');

      await user.type(screen.getByLabelText(/full name/i), 'Test User');
      await user.type(screen.getByLabelText(/email/i), 'test@codebac.eg');
      await user.type(
        screen.getByLabelText(/^password/i, { selector: 'input' }),
        'StrongPass@2026',
      );
      await user.type(
        screen.getByLabelText(/confirm password/i, { selector: 'input' }),
        'StrongPass@2026',
      );
      await user.click(screen.getByRole('checkbox'));
      await user.click(screen.getByRole('button', { name: /create account/i }));

      expect(
        await screen.findByText('Something went wrong. Please try again.'),
      ).toBeInTheDocument();

      expect(screen.queryByText('INTERNAL_ERROR')).not.toBeInTheDocument();
    } finally {
      await i18n.changeLanguage(previousLanguage || 'en');
    }
  });
  it('X1 Login redirects returning Student to /app/dashboard', async () => {
    const user = userEvent.setup();
    renderAt('/login');

    await user.type(screen.getByLabelText(/email/i), 'youssef@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'BacStudent@2026');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Student Dashboard Target')).toBeInTheDocument();
  });

  it('X1 Login redirects first-login Student to /app/welcome and Admin to /admin', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/login');

    await user.type(screen.getByLabelText(/email/i), 'salma@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'BacStudent@2026');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByText('Student Welcome Target')).toBeInTheDocument();
    unmount();

    renderAt('/login');
    await user.type(screen.getByLabelText(/email/i), 'admin@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'BacAdmin@2026');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByText('Admin Dashboard Target')).toBeInTheDocument();
  });

  it('X1 Login handles wrong credentials, unverified resend action, suspended, and locked countdown', async () => {
    const user = userEvent.setup();
    renderAt('/login');

    // Wrong credentials
    await user.type(screen.getByLabelText(/email/i), 'youssef@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'Wrong@1234');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/incorrect email or password/i);

    // Unverified user + clicking Resend verification button
    await user.clear(screen.getByLabelText(/email/i));
    await user.type(screen.getByLabelText(/email/i), 'unverified@codebac.eg');
    await user.clear(screen.getByLabelText(/^password/i, { selector: 'input' }));
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'BacStudent@2026');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/not verified/i);
    const resendBtn = screen.getByRole('button', { name: /resend verification/i });
    await user.click(resendBtn);
    expect(await screen.findByText(/verification email sent/i)).toBeInTheDocument();

    // Suspended user
    await user.clear(screen.getByLabelText(/email/i));
    await user.type(screen.getByLabelText(/email/i), 'suspended@codebac.eg');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/suspended/i);

    // Locked user countdown
    await user.clear(screen.getByLabelText(/email/i));
    await user.type(screen.getByLabelText(/email/i), 'locked@codebac.eg');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/45s/i);
  });

  it('X2 Register skips email verification in mock mode, signs in directly, and allows subsequent login', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/register');

    await user.type(screen.getByLabelText(/full name/i), 'Nourhan Ali');
    await user.type(screen.getByLabelText(/email/i), 'nourhan.new@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'StrongPass@2026');
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: 'input' }),
      'StrongPass@2026',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Student Welcome Target')).toBeInTheDocument();
    expect(screen.queryByText(/check your email/i)).not.toBeInTheDocument();
    unmount();

    // Verify the newly registered mock account can also sign in directly via /login
    renderAt('/login');
    await user.type(screen.getByLabelText(/email/i), 'nourhan.new@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'StrongPass@2026');
    await user.click(screen.getByRole('button', { name: /log in/i }));
    expect(await screen.findByText('Student Welcome Target')).toBeInTheDocument();
  });

  it('X2 Register shows Check your email and leaves account unverified when email verification is enabled', async () => {
    vi.stubEnv('VITE_SKIP_EMAIL_VERIFICATION', 'false');
    try {
      const user = userEvent.setup();
      renderAt('/register');

      await user.type(screen.getByLabelText(/full name/i), 'Nourhan Ali');
      await user.type(screen.getByLabelText(/email/i), 'nourhan.verify@codebac.eg');
      await user.type(
        screen.getByLabelText(/^password/i, { selector: 'input' }),
        'StrongPass@2026',
      );
      await user.type(
        screen.getByLabelText(/confirm password/i, { selector: 'input' }),
        'StrongPass@2026',
      );
      await user.click(screen.getByRole('checkbox'));
      await user.click(screen.getByRole('button', { name: /create account/i }));

      expect(await screen.findByText(/check your email/i)).toBeInTheDocument();

      await user.click(screen.getByRole('link', { name: /go to login/i }));
      await user.type(screen.getByLabelText(/email/i), 'nourhan.verify@codebac.eg');
      await user.type(
        screen.getByLabelText(/^password/i, { selector: 'input' }),
        'StrongPass@2026',
      );
      await user.click(screen.getByRole('button', { name: /log in/i }));
      expect(await screen.findByRole('alert')).toHaveTextContent(/not verified/i);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('X2 Register falls back to Check your email if auto-login returns EMAIL_NOT_VERIFIED', async () => {
    server.use(
      http.post('*/api/v1/auth/login', () =>
        HttpResponse.json({ code: 'EMAIL_NOT_VERIFIED' }, { status: 403 }),
      ),
    );
    const user = userEvent.setup();
    renderAt('/register');

    await user.type(screen.getByLabelText(/full name/i), 'Nourhan Ali');
    await user.type(screen.getByLabelText(/email/i), 'nourhan.backend@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'StrongPass@2026');
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: 'input' }),
      'StrongPass@2026',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/check your email/i)).toBeInTheDocument();
  });

  it('X2 Register redirects to /login cleanly on non-verification auto-login failures', async () => {
    server.use(
      http.post('*/api/v1/auth/login', () =>
        HttpResponse.json({ code: 'SERVICE_UNAVAILABLE' }, { status: 503 }),
      ),
    );
    const user = userEvent.setup();
    const { unmount } = renderAt('/register');

    await user.type(screen.getByLabelText(/full name/i), 'Nourhan Ali');
    await user.type(screen.getByLabelText(/email/i), 'nourhan.fail503@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'StrongPass@2026');
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: 'input' }),
      'StrongPass@2026',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByText(/account created/i)).toBeInTheDocument();
    unmount();

    // Rate-limit failure uses global countdown toast instead of a duplicate info toast
    server.use(
      http.post('*/api/v1/auth/login', () =>
        HttpResponse.json(
          { code: 'RATE_LIMITED' },
          { status: 429, headers: { 'Retry-After': '15' } },
        ),
      ),
    );
    renderAt('/register');
    await user.type(screen.getByLabelText(/full name/i), 'Nourhan Ali');
    await user.type(screen.getByLabelText(/email/i), 'nourhan.fail429@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'StrongPass@2026');
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: 'input' }),
      'StrongPass@2026',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByText(/15s/)).toBeInTheDocument();
    expect(screen.queryByText(/account created/i)).not.toBeInTheDocument();
  });

  it('X3 VerifyEmail handles valid and expired tokens', async () => {
    renderAt('/verify-email?token=valid-token');
    expect(await screen.findByText(/email verified/i)).toBeInTheDocument();

    renderAt('/verify-email?token=expired');
    await waitFor(() => {
      expect(screen.getByText(/invalid or expired link/i)).toBeInTheDocument();
    });
  });

  it('X4 Forgot & Reset password render uniform success, invalid token state, and valid password reset', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/forgot-password');

    await user.type(screen.getByLabelText(/email/i), 'anyone@codebac.eg');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));
    expect(await screen.findByText(/check your inbox/i)).toBeInTheDocument();
    unmount();

    const { unmount: unmountInvalid } = renderAt('/reset-password?token=expired');
    expect(await screen.findByText(/reset link expired or invalid/i)).toBeInTheDocument();
    unmountInvalid();

    renderAt('/reset-password?token=valid-reset');
    await user.type(
      screen.getByLabelText(/^new password/i, { selector: 'input' }),
      'NewStrong@2026',
    );
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: 'input' }),
      'NewStrong@2026',
    );
    await user.click(screen.getByRole('button', { name: /update password/i }));
    expect(await screen.findByText(/password updated/i)).toBeInTheDocument();
  });

  it('X2 Register password rules stay neutral while empty and reflect valid or violated rules live', async () => {
    const user = userEvent.setup();
    renderAt('/register');

    const rulesList = screen.getByRole('list');
    const ruleItems = Array.from(rulesList.querySelectorAll('li'));
    expect(ruleItems).toHaveLength(7);
    expect(ruleItems.every((li) => li.getAttribute('data-status') === 'idle')).toBe(true);

    const pwdInput = screen.getByLabelText(/^password/i, { selector: 'input' });
    await user.type(pwdInput, 'Pass123!م');
    expect(screen.getByText(/no arabic characters/i).closest('li')).toHaveAttribute(
      'data-status',
      'fail',
    );

    await user.clear(pwdInput);
    await user.type(pwdInput, 'BacStudent@2026');
    expect(
      Array.from(rulesList.querySelectorAll('li')).every(
        (li) => li.getAttribute('data-status') === 'pass',
      ),
    ).toBe(true);
  });

  it('X2 Register supports Parent role with single-use linking code validation', async () => {
    const user = userEvent.setup();
    renderAt('/register');

    expect(screen.queryByLabelText(/parent linking code/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Parent' }));

    const codeInput = screen.getByLabelText(/parent linking code/i);
    expect(codeInput).toBeInTheDocument();

    // First try an already-used linking code (CB-4829-EG linked to Nadia Farouk)
    await user.type(screen.getByLabelText(/full name/i), 'Samir Fathy');
    await user.type(screen.getByLabelText(/email/i), 'samir.parent@codebac.eg');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'BacParent@2026');
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: 'input' }),
      'BacParent@2026',
    );
    await user.type(codeInput, 'CB-4829-EG');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/invalid or has already been used/i)).toBeInTheDocument();

    // Switch to unused Salma linking code (CB-2222-EG)
    await user.clear(codeInput);
    await user.type(codeInput, 'CB-2222-EG');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Parent Portal Target')).toBeInTheDocument();
  });

  it('X2 Register validates empty Parent linking code client-side and supports verification screen when skipEmailVerification is false', async () => {
    vi.stubEnv('VITE_SKIP_EMAIL_VERIFICATION', 'false');
    try {
      const user = userEvent.setup();
      renderAt('/register?role=parent');

      await user.type(screen.getByLabelText(/full name/i), 'Hoda Ibrahim');
      await user.type(screen.getByLabelText(/email/i), 'hoda.parent@codebac.eg');
      await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'BacParent@2026');
      await user.type(
        screen.getByLabelText(/confirm password/i, { selector: 'input' }),
        'BacParent@2026',
      );
      await user.click(screen.getByRole('checkbox'));
      await user.click(screen.getByRole('button', { name: /create account/i }));

      expect(
        await screen.findByText(/Enter the parent linking code from your student's profile/i),
      ).toBeInTheDocument();

      await user.type(screen.getByLabelText(/parent linking code/i), 'CB-2222-EG');
      await user.click(screen.getByRole('button', { name: /create account/i }));

      expect(await screen.findByText(/Check your email/i)).toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('Phase 5: prefills ?email= on /register and requires Terms & Privacy consent', async () => {
    const user = userEvent.setup();
    renderAt('/register?email=ali%40codebac.eg');

    expect(screen.getByLabelText(/email/i)).toHaveValue('ali@codebac.eg');
    expect(screen.getByRole('link', { name: 'Terms of Use' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );

    await user.type(screen.getByLabelText(/full name/i), 'Ali Hassan');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'StrongPass@2026');
    await user.type(
      screen.getByLabelText(/confirm password/i, { selector: 'input' }),
      'StrongPass@2026',
    );
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(
      await screen.findByText(/You must agree to the Terms of Use and Privacy Policy/i),
    ).toBeInTheDocument();
  });
});
