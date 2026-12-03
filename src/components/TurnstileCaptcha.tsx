'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          size?: 'normal' | 'compact' | 'flexible' | 'invisible';
          execution?: 'render' | 'execute';
          callback?: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: (errorCode?: string) => void;
          'timeout-callback'?: () => void;
        },
      ) => string;
      execute: (widgetId?: string) => void;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

type CaptchaStatus = 'loading' | 'ready' | 'verifying' | 'verified' | 'error';

interface TurnstileCaptchaProps {
  onTokenChange: (token: string) => void;
  onVerificationError: (message: string) => void;
  disabled?: boolean;
}

export default function TurnstileCaptcha({
  onTokenChange,
  onVerificationError,
  disabled = false,
}: TurnstileCaptchaProps) {
  const siteKey = process.env.NEXT_PUBLIC_SITEKEY?.trim() || '';
  const [status, setStatus] = useState<CaptchaStatus>('loading');
  const [token, setToken] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const onVerificationErrorRef = useRef(onVerificationError);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    onVerificationErrorRef.current = onVerificationError;
  }, [onVerificationError]);

  const reportError = useCallback((message: string) => {
    setStatus('error');
    onVerificationErrorRef.current(message);
  }, []);

  useEffect(() => {
    if (!siteKey) {
      reportError('CAPTCHA configuration is missing. Please try again later.');
      return;
    }

    let cancelled = false;
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-cloudflare-turnstile="true"]',
    );

    const initializeTurnstile = () => {
      if (cancelled) return;

      if (!window.turnstile || !containerRef.current) {
        reportError('Unable to load CAPTCHA verification. Please try again later.');
        return;
      }

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          execution: 'execute',
          theme: 'light',
          callback: (nextToken) => {
            if (cancelled) return;
            setToken(nextToken);
            onTokenChangeRef.current(nextToken);
            setStatus('verified');
          },
          'expired-callback': () => {
            if (cancelled) return;
            setToken('');
            onTokenChangeRef.current('');
            setStatus('ready');
            const message = 'CAPTCHA verification expired. Please submit again.';
            onVerificationErrorRef.current(message);
          },
          'error-callback': (errorCode) => {
            if (cancelled) return true;
            setToken('');
            onTokenChangeRef.current('');
            const code = String(errorCode ?? '');
            const message =
              code === '110200'
                ? `Domain "${window.location.hostname}" is not authorized for this Turnstile key.`
                : code === '110100' || code === '400020'
                  ? 'Cloudflare rejected this Turnstile site key. Check that the active widget is enabled and its Site Key is configured in .env.local.'
                  : code === '110110'
                    ? 'Cloudflare could not find this Turnstile site key. Check the active widget in Cloudflare and update .env.local.'
                    : code === '400070'
                      ? 'This Turnstile widget is disabled in Cloudflare. Enable it and try again.'
                      : code === '400021'
                        ? 'The Turnstile widget region does not match the configured script region.'
                        : `CAPTCHA verification failed${code ? ` (code ${code})` : ''}. Please try again.`;
            reportError(message);
            return true;
          },
          'timeout-callback': () => {
            if (cancelled) return;
            setToken('');
            onTokenChangeRef.current('');
            setStatus('ready');
            const message = 'CAPTCHA verification timed out. Please try again.';
            onVerificationErrorRef.current(message);
          },
        });
        setStatus('ready');
      } catch {
        reportError('Unable to initialize CAPTCHA verification.');
      }
    };

    const handleScriptError = () => {
      if (cancelled) return;
      reportError('Unable to connect to CAPTCHA service. Please try again later.');
    };

    if (existingScript) {
      if (window.turnstile) {
        initializeTurnstile();
      } else {
        existingScript.addEventListener('load', initializeTurnstile);
      }
      existingScript.addEventListener('error', handleScriptError);

      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', initializeTurnstile);
        existingScript.removeEventListener('error', handleScriptError);
      };
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.dataset.cloudflareTurnstile = 'true';
    script.addEventListener('load', initializeTurnstile);
    script.addEventListener('error', handleScriptError);
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.removeEventListener('load', initializeTurnstile);
      script.removeEventListener('error', handleScriptError);
    };
  }, [reportError, siteKey]);

  useEffect(
    () => () => {
      if (window.turnstile && widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          widgetIdRef.current = null;
        }
      }
      widgetIdRef.current = null;
    },
    [],
  );

  const verifyHuman = useCallback(() => {
    if (disabled || status === 'loading' || status === 'verifying') return;

    if (!window.turnstile || !widgetIdRef.current) {
      reportError('CAPTCHA is not ready. Please try again.');
      return;
    }

    if (status === 'error') {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        reportError('Unable to restart CAPTCHA verification. Please try again.');
        return;
      }
    }

    setStatus('verifying');

    try {
      window.turnstile.execute(widgetIdRef.current);
    } catch {
      reportError('Unable to start CAPTCHA verification. Please try again.');
    }
  }, [disabled, reportError, status]);

  function refreshCaptcha() {
    if (!window.turnstile || !widgetIdRef.current) {
      reportError('CAPTCHA is not available. Please refresh the page.');
      return;
    }

    setToken('');
    onTokenChangeRef.current('');
    try {
      window.turnstile.reset(widgetIdRef.current);
      setStatus('ready');
    } catch {
      reportError('Unable to refresh CAPTCHA. Please try again.');
    }
  }

  return (
    <>
      <div className="contact-captcha">
        <label className="captcha-title">CAPTCHA *</label>
        <div
          className={`custom-captcha ${
            status === 'verified' ? 'custom-captcha-verified' : ''
          } ${status === 'error' ? 'custom-captcha-error' : ''}`}
        >
          <div
            className={`captcha-check ${
              status === 'verified' ? 'captcha-check-success' : ''
            } ${status === 'verifying' ? 'captcha-check-loading' : ''}`}
          >
            {status === 'verified' ? (
              <ShieldCheck size={22} />
            ) : status === 'verifying' ? (
              <RefreshCw size={20} className="captcha-spin" />
            ) : (
              <span />
            )}
          </div>

          <div className="captcha-content">
            <strong>
              {status === 'verified'
                ? 'Verification successful'
                : status === 'verifying'
                  ? 'Verifying...'
                  : status === 'error'
                    ? 'Verification failed'
                    : 'Verify you are human'}
            </strong>
            <small>
              {status === 'error'
                ? 'See the message below the form.'
                : status === 'verified'
                  ? 'You can now submit the form.'
                  : status === 'verifying'
                    ? 'Verifying your request. Please wait…'
                    : 'Click to complete the security check.'}
            </small>
          </div>

          {token ? (
            <button
              type="button"
              className="captcha-refresh-icon-button"
              onClick={refreshCaptcha}
              disabled={disabled}
              aria-label="Refresh CAPTCHA"
            >
              <RefreshCw size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="captcha-verify-button"
              onClick={verifyHuman}
              disabled={disabled || status === 'loading' || status === 'verifying'}
            >
              {status === 'loading'
                ? 'Loading...'
                : status === 'verifying'
                  ? 'Checking...'
                  : 'I’m human'}
            </button>
          )}
        </div>
      </div>
      <div ref={containerRef} className="turnstile-invisible" aria-hidden="true" />
    </>
  );
}
