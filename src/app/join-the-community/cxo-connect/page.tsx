'use client';

import React, { FormEvent, useEffect, useState } from 'react';
import TurnstileCaptcha from '@/components/TurnstileCaptcha';
import {
  websiteFormsService,
  type FormQuestionPublic,
  type PublicCustomForm,
} from '@/services/forms.service';

const FORM_SLUG = 'join-the-network';

const eligibleTitles = [
  'CIOs – Chief Information Officers',
  'CTOs – Chief Technology Officers',
  'CDOs – Chief Digital Officers',
  'CDOs – Chief Data Officers',
  'CISOs – Chief Information Security Officers',
  'ITDMs – Senior Most Information Technology Decision Makers',
];

type Answers = Record<string, unknown>;

export default function CxoConnectPage() {
  const [form, setForm] = useState<PublicCustomForm | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaResetKey, setCaptchaResetKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadForm() {
      try {
        setLoading(true);
        setSubmitError(null);

        const response = await websiteFormsService.getFormBySlug(FORM_SLUG);

        if (!active) return;

        setForm(response);

        const initialAnswers: Answers = {};

        response.questions.forEach((question) => {
          initialAnswers[question.key] = question.type === 'checkbox' ? false : '';
        });

        setAnswers(initialAnswers);
      } catch (error: unknown) {
        if (!active) return;

        setSubmitError(
          error instanceof Error ? error.message : 'Unable to load the form. Please try again.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadForm();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!submitSuccess) return;

    const timer = setTimeout(() => setSubmitSuccess(false), 3000);

    return () => clearTimeout(timer);
  }, [submitSuccess]);

  function handleChange(key: string, value: unknown) {
    setAnswers((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSubmitError(null);
  }

  function validateAnswers(): string | null {
    if (!form) return 'Form configuration is unavailable.';

    for (const question of form.questions) {
      const value = answers[question.key];
      const validation = question.validation;

      const empty =
        value === undefined ||
        value === null ||
        (typeof value === 'string' && !value.trim()) ||
        (Array.isArray(value) && value.length === 0);

      if (validation?.required && empty) {
        return `${question.label} is required.`;
      }

      if (empty) continue;

      if (typeof value === 'string') {
        if (validation?.minLength !== undefined && value.length < validation.minLength) {
          return `${question.label} must contain at least ${validation.minLength} characters.`;
        }

        if (validation?.maxLength !== undefined && value.length > validation.maxLength) {
          return `${question.label} must not exceed ${validation.maxLength} characters.`;
        }

        if (validation?.pattern) {
          try {
            if (!new RegExp(validation.pattern).test(value)) {
              return validation.customErrorMessage || `Please enter a valid ${question.label}.`;
            }
          } catch {
            // Ignore an invalid pattern from the backend.
          }
        }

        if (question.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return `Please enter a valid email address for ${question.label}.`;
        }

        if (question.type === 'url' && !/^https?:\/\/.+/i.test(value)) {
          return `Please enter a valid URL for ${question.label}.`;
        }
      }

      if (question.type === 'number' && typeof value === 'number') {
        if (validation?.min !== undefined && value < validation.min) {
          return `${question.label} must be at least ${validation.min}.`;
        }

        if (validation?.max !== undefined && value > validation.max) {
          return `${question.label} must not exceed ${validation.max}.`;
        }
      }
    }

    return null;
  }

  function renderQuestion(question: FormQuestionPublic) {
    const value = answers[question.key];
    const required = question.validation?.required ?? false;

    const commonProps = {
      id: question.key,
      name: question.key,
      required,
      placeholder: question.placeholder || `Enter ${question.label}`,
      value: typeof value === 'string' ? value : '',
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
      ) => {
        const rawValue = event.target.value;
        const answer = question.type === 'number' && rawValue !== '' ? Number(rawValue) : rawValue;
        handleChange(question.key, answer);
      },
      minLength: question.validation?.minLength,
      maxLength: question.validation?.maxLength,
    };

    switch (question.type) {
      case 'long_text':
      case 'paragraph':
      case 'textarea':
        return <textarea {...commonProps} rows={4} />;

      case 'dropdown':
      case 'select':
      case 'single_select':
        return (
          <select
            id={question.key}
            name={question.key}
            required={required}
            value={typeof value === 'string' ? value : ''}
            onChange={(event) => handleChange(question.key, event.target.value)}
          >
            <option value="">{question.placeholder || `Select ${question.label}`}</option>

            {(question.options || []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'radio':
      case 'multiple_choice':
        return (
          <div className="cxo-dynamic-options">
            {(question.options || []).map((option) => (
              <label key={option.value} className="cxo-dynamic-option">
                <input
                  type="radio"
                  name={question.key}
                  value={option.value}
                  required={required}
                  checked={value === option.value}
                  onChange={() => handleChange(question.key, option.value)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        if (question.options?.length) {
          const selectedValues = Array.isArray(value) ? value : [];

          return (
            <div className="cxo-dynamic-options">
              {question.options.map((option) => (
                <label key={option.value} className="cxo-dynamic-option">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={(event) => {
                      const nextValues = event.target.checked
                        ? [...selectedValues, option.value]
                        : selectedValues.filter((item) => item !== option.value);

                      handleChange(question.key, nextValues);
                    }}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          );
        }

        return (
          <label className="cxo-dynamic-option">
            <input
              type="checkbox"
              checked={value === true}
              onChange={(event) => handleChange(question.key, event.target.checked)}
            />
            <span>{question.placeholder || question.label}</span>
          </label>
        );

      case 'rating':
        return (
          <select
            id={question.key}
            required={required}
            value={String(value ?? '')}
            onChange={(event) => handleChange(question.key, Number(event.target.value))}
          >
            <option value="">Select rating</option>
            {[1, 2, 3, 4, 5].map((rating) => (
              <option key={rating} value={rating}>
                {rating}
              </option>
            ))}
          </select>
        );

      case 'file':
      case 'file_upload':
      case 'image_upload':
      case 'attachment':
      case 'upload':
        return (
          <input
            id={question.key}
            type="file"
            required={required}
            accept={question.validation?.acceptedFileTypes?.join(',')}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;

              const maxSize = (question.validation?.maxFileSizeMb ?? 10) * 1024 * 1024;

              if (file.size > maxSize) {
                setSubmitError(
                  `${question.label} must be smaller than ${
                    question.validation?.maxFileSizeMb ?? 10
                  } MB.`,
                );
                event.target.value = '';
                return;
              }

              void (async () => {
                try {
                  const uploaded = await websiteFormsService.uploadFile(
                    FORM_SLUG,
                    question.key,
                    file,
                  );

                  handleChange(question.key, uploaded);
                } catch (error: unknown) {
                  setSubmitError(
                    error instanceof Error ? error.message : `Unable to upload ${question.label}.`,
                  );
                }
              })();
            }}
          />
        );

      default: {
        const inputType =
          question.type === 'email'
            ? 'email'
            : question.type === 'number'
              ? 'number'
              : question.type === 'phone' || question.type === 'tel'
                ? 'tel'
                : question.type === 'date'
                  ? 'date'
                  : question.type === 'url'
                    ? 'url'
                    : 'text';

        return (
          <input
            {...commonProps}
            type={inputType}
            min={question.validation?.min}
            max={question.validation?.max}
          />
        );
      }
    }
  }

  async function submitForm(token?: string) {
    if (!form || submitting) return;

    try {
      setSubmitting(true);

      await websiteFormsService.submitForm(FORM_SLUG, {
        answers,
        ...(token ? { captchaToken: token } : {}),
      });

      setSubmitSuccess(true);
      setCaptchaToken('');
      setCaptchaResetKey((key) => key + 1);

      const resetAnswers: Answers = {};

      form.questions.forEach((question) => {
        resetAnswers[question.key] = question.type === 'checkbox' ? false : '';
      });

      setAnswers(resetAnswers);
    } catch (error: unknown) {
      if (token) {
        setCaptchaToken('');
        setCaptchaResetKey((key) => key + 1);
      }

      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to submit your application. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleCaptchaTokenChange(token: string) {
    setCaptchaToken(token);
    if (token) setSubmitError(null);
  }

  function handleCaptchaError(message: string) {
    setCaptchaToken('');
    setSubmitError(message);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form || submitting) return;

    setSubmitError(null);
    setSubmitSuccess(false);

    const validationError = validateAnswers();

    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    if (form.settings.captchaEnabled && !captchaToken) {
      setSubmitError('Please complete security verification before submitting.');
      return;
    }

    await submitForm(captchaToken || undefined);
  }

  const modules = [...(form?.modules || [])].sort((a, b) => a.order - b.order);

  const sortedQuestions = [...(form?.questions || [])].sort((a, b) => a.order - b.order);

  function renderField(question: FormQuestionPublic) {
    return (
      <div
        className={`cxo-dynamic-field ${question.width === 'full' ? 'full-width' : ''}`}
        key={question.key}
      >
        <label htmlFor={question.key}>
          {question.label}
          {question.validation?.required && <span className="required-star"> *</span>}
        </label>

        {question.description && <small>{question.description}</small>}

        {renderQuestion(question)}
      </div>
    );
  }

  return (
    <main className="cxo-join-page">
      {/* HERO - unchanged */}

      <section className="cxo-join-hero">
        <div className="cxo-join-container">
          <p className="cxo-join-breadcrumb">Join Us</p>
          <h1>CXO Connect</h1>
        </div>
      </section>

      {/* CONTENT */}

      <section className="cxo-join-section">
        <div className="cxo-join-container cxo-join-grid">
          {/* LEFT CONTENT - KEEPING YOUR ORIGINAL CONTENT */}

          <div className="cxo-join-content">
            <span className="cxo-join-label">CXO Hub Network</span>

            <h2>Dear CXO,</h2>

            <p>
              We invite <strong>YOU</strong> to join our network. I look forward to forging a
              mutually beneficial and collaborative partnership.
            </p>

            <p>
              Thank you for entrusting us with the opportunity to contribute to your success.
              Together, we will shape a future where technology empowers and connects us all.
            </p>

            <div className="cxo-join-signature">
              <p>Regards,</p>
              <h3>Anoop Mathur</h3>
            </div>

            <div className="cxo-eligible-box">
              <h3>CXO Titles Eligible to Join the Network:</h3>

              <ul>
                {eligibleTitles.map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* RIGHT FORM - DYNAMIC API INTEGRATION */}

          <form className="cxo-join-form" onSubmit={handleSubmit}>
            <h2>{form?.name || 'Join the Network'}</h2>

            {submitSuccess && (
              <div className="success-popup" role="alert">
                <div className="success-popup-icon">✓</div>

                <div className="success-popup-content">
                  <strong>Success!</strong>
                  <p>
                    {form?.settings.successMessage ||
                      'Your application has been submitted successfully.'}
                  </p>
                </div>

                <button
                  type="button"
                  className="success-popup-close"
                  onClick={() => setSubmitSuccess(false)}
                  aria-label="Close success message"
                >
                  ×
                </button>
              </div>
            )}

            {loading ? (
              <div className="cxo-dynamic-loading">
                <span />
              </div>
            ) : !form ? (
              <p className="form-error">Unable to load the form. Please refresh the page.</p>
            ) : (
              <>
                {form.description && <p>{form.description}</p>}

                {modules.length > 0 ? (
                  modules.map((module) => {
                    const moduleQuestions = sortedQuestions.filter(
                      (question) => question.moduleKey === module.key,
                    );

                    if (!moduleQuestions.length) return null;

                    return (
                      <div className="cxo-dynamic-module" key={module.key}>
                        <h3>{module.title}</h3>

                        {module.description && <p>{module.description}</p>}

                        <div className="cxo-dynamic-fields">{moduleQuestions.map(renderField)}</div>
                      </div>
                    );
                  })
                ) : (
                  <div className="cxo-dynamic-fields">{sortedQuestions.map(renderField)}</div>
                )}

                {form.settings.captchaEnabled && (
                  <TurnstileCaptcha
                    key={captchaResetKey}
                    disabled={submitting}
                    onTokenChange={handleCaptchaTokenChange}
                    onVerificationError={handleCaptchaError}
                  />
                )}

                <button
                  type="submit"
                  disabled={submitting || (form.settings.captchaEnabled && !captchaToken)}
                >
                  {submitting ? 'Submitting...' : form.settings.submitButtonText || 'Submit'}
                </button>
              </>
            )}

            {submitError && (
              <p className="cxo-submit-error" role="alert">
                {submitError}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
