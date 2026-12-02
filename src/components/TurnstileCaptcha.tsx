'use client';

import { useEffect, useRef, useState } from 'react';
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
  disabled?: boolean;
}

export default function TurnstileCaptcha({
  onTokenChange,
  disabled = false,
}: TurnstileCaptchaProps) {
  const siteKey = process.env.NEXT_PUBLIC_SITEKEY?.trim() || '';
  const [status, setStatus] = useState<CaptchaStatus>('loading');
  const [token, setToken] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!siteKey) {
      setStatus('error');
      setErrorMessage('CAPTCHA configuration is missing. Please try again later.');
      return;
    }

    let cancelled = false;
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-cloudflare-turnstile="true"]',
    );

    const initializeTurnstile = () => {
      if (cancelled) return;

      if (!window.turnstile || !containerRef.current) {
        setStatus('error');
        setErrorMessage('Unable to load CAPTCHA verification. Please try again later.');
        return;
      }

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          size: 'invisible',
          execution: 'execute',
          theme: 'light',
          callback: (nextToken) => {
            if (cancelled) return;
            setToken(nextToken);
            onTokenChangeRef.current(nextToken);
            setStatus('verified');
            setErrorMessage('');
          },
          'expired-callback': () => {
            if (cancelled) return;
            setToken('');
            onTokenChangeRef.current('');
            setStatus('ready');
            setErrorMessage('CAPTCHA verification expired. Please verify again.');
          },
          'error-callback': (errorCode) => {
            if (cancelled) return;
            setToken('');
            onTokenChangeRef.current('');
            setStatus('error');
            setErrorMessage(
              errorCode === '110200'
                ? `Hostname "${window.location.hostname}" is not authorized for this Turnstile site key. Add it to the allowed hostnames or configure a site key for this environment.`
                : 'CAPTCHA verification failed. Please try again.',
            );
          },
          'timeout-callback': () => {
            if (cancelled) return;
            setToken('');
            onTokenChangeRef.current('');
            setStatus('ready');
            setErrorMessage('CAPTCHA verification timed out. Please try again.');
          },
        });
        setStatus('ready');
      } catch {
        setStatus('error');
        setErrorMessage('Unable to initialize CAPTCHA verification.');
      }
    };

    const handleScriptError = () => {
      if (cancelled) return;
      setStatus('error');
      setErrorMessage('Unable to connect to CAPTCHA service. Please try again later.');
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
  }, [siteKey]);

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

  function verifyHuman() {
    if (disabled || status === 'loading' || status === 'verifying') return;

    if (!window.turnstile || !widgetIdRef.current) {
      setStatus('error');
      setErrorMessage('CAPTCHA is not ready. Please refresh the page and try again.');
      return;
    }

    setStatus('verifying');
    setErrorMessage('');

    try {
      window.turnstile.execute(widgetIdRef.current);
    } catch {
      setStatus('error');
      setErrorMessage('Unable to start CAPTCHA verification. Please try again.');
    }
  }

  function refreshCaptcha() {
    if (!window.turnstile || !widgetIdRef.current) {
      setStatus('error');
      setErrorMessage('CAPTCHA is not available. Please refresh the page.');
      return;
    }

    setToken('');
    onTokenChangeRef.current('');
    try {
      window.turnstile.reset(widgetIdRef.current);
      setStatus('ready');
      setErrorMessage('');
    } catch {
      setStatus('error');
      setErrorMessage('Unable to refresh CAPTCHA. Please try again.');
    }
  }

  return (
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
            {errorMessage ||
              (status === 'verified'
                ? 'You can now submit the form.'
                : status === 'verifying'
                  ? 'Cloudflare is checking your request.'
                  : 'Click to complete the security check.')}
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
      {errorMessage && (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      )}
      <div ref={containerRef} className="turnstile-invisible" aria-hidden="true" />
    </div>
  );
}
