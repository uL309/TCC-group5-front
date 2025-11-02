export const environment = {
  production: true,
  // Runtime injection: window.ENV_CONFIG?.apiUrl será injetado no index.html pelo entrypoint.sh
  // Fallback para localhost durante desenvolvimento local
  apiUrl: (window as any).ENV_CONFIG?.apiUrl || 'http://localhost:8080',
};
