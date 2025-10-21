#!/usr/bin/env bash
set -o errexit

# Instalar dependencias Python
pip install -r requirements.txt

# Instalar Node.js y npm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
nvm install 18
nvm use 18

# Build del frontend
cd ..
npm install
CI=false npm run build
cd backend

# Colectar archivos estáticos y migrar
python manage.py collectstatic --no-input
python manage.py migrate

