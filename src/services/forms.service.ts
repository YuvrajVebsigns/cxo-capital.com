import { API_ENDPOINTS } from '@/constants/api';
import {
  buildWebsiteAuthHeaders,
  clearWebsiteAuth,
  ensureWebsiteAuth,
  getApiErrorStatus,
  getWebsiteDomain,
} from '@/lib/website-auth';
import { apiFetch } from '@/services/apiFetch';

export type FormFieldType =
  | 'short_text'
  | 'long_text'
  | 'paragraph'
  | 'email'
  | 'number'
  | 'phone'
  | 'date'
  | 'dropdown'
  | 'radio'
  | 'checkbox'
  | 'rating'
  | 'url'
  | 'text'
  | 'textarea'
  | 'select'
  | 'tel'
  | 'single_input'
  | 'single_select'
  | 'multiple_choice'
  | 'file'
  | 'file_upload'
  | 'image_upload'
  | 'attachment'
  | 'upload';

export interface FormQuestionOption {
  label: string;
  value: string;
}

export interface FormQuestionValidation {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  customErrorMessage?: string;
  acceptedFileTypes?: string[];
  maxFileSizeMb?: number;
}

export interface FormUploadedFileValue {
  fileId?: string;
  url: string;
  originalName: string;
  mimeType?: string;
  size?: number;
  fileType?: string;
}

export interface FormModulePublic {
  key: string;
  title: string;
  description?: string;
  order: number;
}

export interface FormQuestionPublic {
  key: string;
  moduleKey?: string;
  label: string;
  description?: string;
  placeholder?: string;
  url?: string;
  type: FormFieldType;
  options?: FormQuestionOption[];
  validation?: FormQuestionValidation;
  order: number;
  width?: 'full' | 'half';
}

export interface PublicFormSettings {
  submitButtonText?: string;
  successMessage?: string;
  redirectUrl?: string | null;
  captchaEnabled?: boolean;
  allowMultipleSubmissions?: boolean;
  requireEmailOtp?: boolean;
  stepByStepModules?: boolean;
  otpExpiryMinutes?: number;
}

export interface PublicCustomForm {
  id: string;
  name: string;
  slug: string;
  description?: string;
  settings: PublicFormSettings;
  modules?: FormModulePublic[];
  questions: FormQuestionPublic[];
}

export interface SendFormOtpPayload {
  email: string;
  captchaToken?: string;
}

export interface SendFormOtpResponse {
  success: boolean;
  message: string;
  expiresInMinutes: number;
}

export interface VerifyFormOtpPayload {
  email: string;
  otp: string;
}

export interface FormProgressResponse {
  submissionId: string;
  status: 'draft' | 'submitted';
  alreadySubmitted: boolean;
  email: string;
  emailVerified: boolean;
  answers: Record<string, unknown>;
  completedModuleKeys: string[];
  currentModuleOrder: number;
  totalModules: number;
  lastSavedAt: string | null;
  submittedAt: string | null;
}

export interface VerifyFormOtpResponse extends FormProgressResponse {
  sessionToken: string;
  previousAnswers?: Record<string, unknown>;
}

export interface SaveModuleProgressPayload {
  moduleKey: string;
  answers: Record<string, unknown>;
  markComplete?: boolean;
}

export interface SaveModuleProgressResponse extends FormProgressResponse {
  success: boolean;
}

export interface SubmitFormPayload {
  answers: Record<string, unknown>;
  captchaToken?: string;
}

export interface SubmitFormResponse {
  success: boolean;
  message: string;
  submissionId: string;
  redirectUrl?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function unwrapApiData<T>(response: unknown): T {
  if (
    isRecord(response) &&
    'success' in response &&
    'data' in response &&
    response.data !== undefined
  ) {
    return response.data as T;
  }
  return response as T;
}

function getUploadedFileUrl(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (!isRecord(value)) return null;

  for (const key of ['url', 'fileUrl', 'file_url', 'location', 'path', 'filePath', 'secure_url']) {
    const url = value[key];
    if (typeof url === 'string' && url.length > 0) return url;
  }

  for (const key of ['data', 'file', 'files', 'media', 'result']) {
    const nestedValue = value[key];
    if (Array.isArray(nestedValue)) {
      const nestedUrl = nestedValue.map(getUploadedFileUrl).find(Boolean);
      if (nestedUrl) return nestedUrl;
    } else {
      const nestedUrl = getUploadedFileUrl(nestedValue);
      if (nestedUrl) return nestedUrl;
    }
  }

  return null;
}

export function parseUploadedFileValue(val: unknown): FormUploadedFileValue | null {
  if (!val) return null;

  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (/^https?:\/\/\S+$/i.test(trimmed) || trimmed.startsWith('/uploads/')) {
      const fallback = trimmed.split('/').pop()?.split('?')[0] || 'Uploaded file';
      return { url: trimmed, originalName: decodeURIComponent(fallback) };
    }
    return null;
  }

  if (isRecord(val)) {
    const url = getUploadedFileUrl(val);
    if (!url) return null;
    const fallback = url.split('/').pop()?.split('?')[0] || 'Uploaded file';
    const originalName =
      typeof val.originalName === 'string' && val.originalName.trim()
        ? val.originalName.trim()
        : decodeURIComponent(fallback);

    return {
      ...(typeof val.fileId === 'string' && val.fileId.trim() ? { fileId: val.fileId.trim() } : {}),
      url,
      originalName,
      ...(typeof val.mimeType === 'string' && val.mimeType.trim()
        ? { mimeType: val.mimeType.trim() }
        : {}),
      ...(typeof val.size === 'number' && !Number.isNaN(val.size) ? { size: val.size } : {}),
      ...(typeof val.fileType === 'string' && val.fileType.trim()
        ? { fileType: val.fileType.trim() }
        : {}),
    };
  }

  return null;
}

export function formatUploadedFileSize(bytes?: number): string {
  if (bytes === undefined || bytes === null || Number.isNaN(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function websiteFormRequest<T>(
  endpoint: string,
  options: {
    method: 'GET' | 'POST' | 'PATCH';
    body?: unknown;
    sessionToken?: string;
  },
): Promise<T> {
  const domain = getWebsiteDomain();

  const execute = async () => {
    const auth = await ensureWebsiteAuth(domain, { sameOrigin: true });
    const headers: Record<string, string> = {
      ...buildWebsiteAuthHeaders(auth),
      'x-website-domain': domain,
    };

    if (options.sessionToken) {
      headers['x-form-session'] = options.sessionToken;
    }

    const raw = await apiFetch<unknown>(endpoint, {
      requireAuth: false,
      sameOrigin: true,
      method: options.method,
      headers,
      body:
        typeof FormData !== 'undefined' && options.body instanceof FormData
          ? options.body
          : options.body !== undefined
            ? JSON.stringify(options.body)
            : undefined,
    });

    return unwrapApiData<T>(raw);
  };

  try {
    return await execute();
  } catch (error: unknown) {
    if (getApiErrorStatus(error) !== 401 || options.sessionToken) {
      throw error;
    }

    clearWebsiteAuth();
    return execute();
  }
}

export const websiteFormsService = {
  getFormBySlug(slug: string): Promise<PublicCustomForm> {
    return websiteFormRequest<PublicCustomForm>(API_ENDPOINTS.WEBSITE.FORMS.BY_SLUG(slug), {
      method: 'GET',
    });
  },

  sendOtp(slug: string, payload: SendFormOtpPayload): Promise<SendFormOtpResponse> {
    return websiteFormRequest<SendFormOtpResponse>(API_ENDPOINTS.WEBSITE.FORMS.SEND_OTP(slug), {
      method: 'POST',
      body: payload,
    });
  },

  verifyOtp(slug: string, payload: VerifyFormOtpPayload): Promise<VerifyFormOtpResponse> {
    return websiteFormRequest<VerifyFormOtpResponse>(API_ENDPOINTS.WEBSITE.FORMS.VERIFY_OTP(slug), {
      method: 'POST',
      body: payload,
    });
  },

  getProgress(slug: string, sessionToken: string): Promise<FormProgressResponse> {
    return websiteFormRequest<FormProgressResponse>(API_ENDPOINTS.WEBSITE.FORMS.PROGRESS(slug), {
      method: 'GET',
      sessionToken,
    });
  },

  saveModuleProgress(
    slug: string,
    sessionToken: string,
    payload: SaveModuleProgressPayload,
  ): Promise<SaveModuleProgressResponse> {
    return websiteFormRequest<SaveModuleProgressResponse>(
      API_ENDPOINTS.WEBSITE.FORMS.PROGRESS(slug),
      {
        method: 'PATCH',
        sessionToken,
        body: payload,
      },
    );
  },

  async uploadFile(
    slug: string,
    questionKey: string,
    file: File,
    sessionToken?: string,
  ): Promise<FormUploadedFileValue> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('questionKey', questionKey);
    const response = await websiteFormRequest<unknown>(API_ENDPOINTS.WEBSITE.FORMS.UPLOAD(slug), {
      method: 'POST',
      sessionToken,
      body: formData,
    });
    const parsed = parseUploadedFileValue(response);

    if (parsed) {
      return {
        ...parsed,
        originalName: parsed.originalName || file.name,
        mimeType: parsed.mimeType || file.type || undefined,
        size: parsed.size ?? file.size,
      };
    }

    const url = getUploadedFileUrl(response);
    if (!url) {
      throw new Error('The upload service did not return a file URL.');
    }

    return {
      url,
      originalName: file.name,
      mimeType: file.type || undefined,
      size: file.size,
    };
  },

  submitForm(
    slug: string,
    payload: SubmitFormPayload,
    sessionToken?: string,
  ): Promise<SubmitFormResponse> {
    return websiteFormRequest<SubmitFormResponse>(API_ENDPOINTS.WEBSITE.FORMS.SUBMIT(slug), {
      method: 'POST',
      sessionToken,
      body: payload,
    });
  },
};
