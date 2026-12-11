type EnvKey =
  | 'VITE_API_URL'
  | 'VITE_API_BASE_URL'
  | 'VITE_CASDOOR_SERVER_URL'
  | 'VITE_CASDOOR_CLIENT_ID'
  | 'VITE_CASDOOR_APP_NAME'
  | 'VITE_CASDOOR_ORGANIZATION_NAME'
  | 'VITE_ENTERPRISE_ID';

declare global {
  interface Window {
    __ENV__?: Partial<Record<EnvKey, string>>;
  }
}

// Container writes /env.js at start (docker-entrypoint.sh); build-time values are the fallback.
export const readEnv = (key: EnvKey): string =>
  window.__ENV__?.[key] || import.meta.env[key] || '';

export const env = {
  apiBaseUrl: readEnv('VITE_API_BASE_URL') ?? '',
};
