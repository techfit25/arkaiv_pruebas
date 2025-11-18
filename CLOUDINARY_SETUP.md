# 📸 Configuración de Cloudinary para Almacenamiento de Imágenes

## ¿Por qué Cloudinary?

Render.com usa un sistema de archivos **efímero** que borra todos los archivos subidos cada vez que hay un deploy. Por eso necesitamos un servicio externo de almacenamiento en la nube.

**Cloudinary** es perfecto porque:
- ✅ **Gratis** hasta 25 GB y 25,000 transformaciones/mes
- ✅ **CDN incluido** (las imágenes cargan rápido en todo el mundo)
- ✅ **Optimización automática** de imágenes
- ✅ **Fácil integración** con Django

---

## 🚀 Paso 1: Crear Cuenta en Cloudinary

1. Ve a: https://cloudinary.com/users/register_free

2. **Regístrate** con:
   - Email
   - O GitHub
   - O Google

3. Verifica tu email

4. **¡No cierres la página!** Necesitarás las credenciales

---

## 🔑 Paso 2: Obtener Credenciales

Después de registrarte, verás tu **Dashboard** con esta información:

```
Cloud name: tu-cloud-name
API Key: 123456789012345
API Secret: abc123def456ghi789
```

📋 **Copia estos 3 valores** - los necesitarás en el siguiente paso.

---

## ⚙️ Paso 3: Configurar Variables de Entorno en Render.com

### En Desarrollo Local (Opcional):

1. Crea un archivo `.env` en la carpeta `backend/`:

```bash
CLOUDINARY_CLOUD_NAME=tu-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abc123def456ghi789
```

2. Asegúrate de que `.env` esté en `.gitignore` (ya lo está)

### En Render.com (IMPORTANTE):

1. Ve a tu dashboard: https://dashboard.render.com

2. Selecciona tu servicio **Web Service** (arkaiv-pets)

3. Ve a la pestaña **"Environment"** en el menú lateral

4. Haz clic en **"Add Environment Variable"**

5. Agrega estas 3 variables una por una:

   **Variable 1:**
   - Key: `CLOUDINARY_CLOUD_NAME`
   - Value: `tu-cloud-name` (el que copiaste)

   **Variable 2:**
   - Key: `CLOUDINARY_API_KEY`
   - Value: `123456789012345` (el que copiaste)

   **Variable 3:**
   - Key: `CLOUDINARY_API_SECRET`
   - Value: `abc123def456ghi789` (el que copiaste)

6. Haz clic en **"Save Changes"**

⚠️ **Render automáticamente hará un nuevo deploy** cuando guardes las variables.

---

## 📦 Paso 4: Instalar Dependencias (Desarrollo Local)

Si quieres probar en local con Cloudinary:

```bash
cd backend
pip install -r requirements.txt
```

---

## 🧪 Paso 5: Probar que Funciona

### Después del Deploy en Render:

1. Espera a que termine el deploy (3-5 minutos)

2. Ve a tu app: `https://arkaiv-pets.onrender.com`

3. Inicia sesión

4. Intenta **editar una mascota** y subir una foto

5. **¡Debería funcionar!** La imagen ahora se sube a Cloudinary

### Verificar en Cloudinary:

1. Ve a: https://console.cloudinary.com/console/media_library

2. Deberías ver tu imagen subida en la carpeta **"pets/"**

3. Si haces clic en la imagen, verás su URL pública de Cloudinary

---

## 🔍 Verificar Configuración

### Ver Logs en Render:

1. En tu servicio en Render, ve a **"Logs"**

2. Busca líneas como:
   ```
   Cloudinary configured successfully
   Using Cloudinary storage for media files
   ```

3. Si no ves esto, revisa que las variables de entorno estén bien configuradas

### Probar en Local (Opcional):

Si configuraste el `.env` local:

```bash
cd backend
python manage.py shell
```

Dentro del shell:

```python
from django.core.files.storage import default_storage
print(default_storage.__class__.__name__)
# Debería imprimir: MediaCloudinaryStorage
```

---

## ❌ Solución de Problemas

### Error: "Cloudinary credentials not configured"

**Causa**: Las variables de entorno no están configuradas

**Solución**: 
1. Verifica que agregaste las 3 variables en Render
2. Los nombres deben ser **exactos**:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

### Error: "Invalid API key"

**Causa**: La API key está mal copiada

**Solución**:
1. Ve a tu dashboard de Cloudinary
2. Copia nuevamente el API Key (asegúrate de copiar todo)
3. Actualiza la variable en Render

### La imagen no se sube

**Causa**: Múltiples posibilidades

**Solución**:
1. Verifica los logs en Render
2. Verifica que el archivo sea una imagen válida (JPG, PNG, etc.)
3. Verifica que el archivo no sea muy grande (máx 10MB por defecto)

---

## 💰 Límites del Plan Gratuito

Cloudinary Free incluye:

- ✅ **25 GB** de almacenamiento
- ✅ **25,000 transformaciones** por mes
- ✅ **25 GB** de ancho de banda
- ✅ CDN gratis
- ✅ Optimización automática

Para una app pequeña/mediana, esto es **más que suficiente**.

---

## 📊 Monitorear Uso

Ve a: https://console.cloudinary.com/console/lui/usage

Aquí puedes ver:
- Cuánto almacenamiento has usado
- Cuántas transformaciones has hecho
- Cuánto ancho de banda has consumido

---

## 🎯 ¿Qué Cambia en el Código?

**Nada más que hacer** - el código ya está configurado. 

Cuando las variables de entorno están configuradas:
- ✅ Django automáticamente usa Cloudinary
- ✅ Las imágenes se suben a Cloudinary en lugar del servidor
- ✅ Las URLs se generan automáticamente apuntando a Cloudinary CDN

Cuando NO están configuradas:
- ✅ Django usa el sistema de archivos local (para desarrollo)

---

## 🚀 Siguiente Paso

1. **Crea tu cuenta en Cloudinary** (5 minutos)
2. **Copia las credenciales**
3. **Agrégalas en Render** como variables de entorno
4. **Espera el deploy** (automático)
5. **¡Prueba subir una foto!**

---

## 📞 ¿Necesitas Ayuda?

Si algo no funciona:
1. Verifica que las 3 variables estén en Render
2. Copia los logs de Render y envíamelos
3. Intenta subir una foto y envíame el error exacto

¡Todo va a funcionar! 🎉

