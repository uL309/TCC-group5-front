#!/bin/sh
set -e

# Injeta variáveis de ambiente no index.html em runtime
# Isso permite que a configuração seja dinâmica sem rebuild da imagem

API_URL="${API_URL:-http://localhost:8080}"

echo "🔧 Configurando API URL: $API_URL"

# Cria o arquivo env-config.js com a configuração
cat > /usr/share/nginx/html/assets/env-config.js << EOF
window.ENV_CONFIG = {
  apiUrl: '$API_URL'
};
EOF

echo "✅ Configuração injetada com sucesso!"

# Inicia o Nginx
exec nginx -g 'daemon off;'
