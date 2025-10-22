#!/usr/bin/env bash
set -o errexit

# Instalar dependencias Python
pip install -r requirements.txt

# Colectar archivos estáticos y migrar
python manage.py collectstatic --no-input
python manage.py migrate

