# 🔍 Guía de Diagnóstico: Problema con Fotos

## Problema Actual
- Error 404 al cargar imágenes
- Las imágenes no se guardan en el backend

## ✅ Cambios Realizados

### Backend
1. ✅ Agregado logging detallado en `pets/views.py`
2. ✅ Configurado sistema de logging en `settings.py`
3. ✅ Configuración de MEDIA_URL y MEDIA_ROOT correcta

### Frontend
1. ✅ Agregado logging detallado en `DataManager.js`
2. ✅ FormData se envía correctamente
3. ✅ Headers configurados correctamente

## 📋 Pasos para Diagnosticar

### 1. Reiniciar el Servidor Backend
```bash
cd backend
python3 manage.py runserver
```

### 2. Abrir la Consola del Navegador
- Chrome/Firefox: F12 → pestaña "Console"
- Limpiar la consola antes de probar

### 3. Intentar Subir una Foto
**Opción A: Crear nueva mascota**
- Clic en "➕ Agregar Nueva Mascota"
- Llenar formulario
- Seleccionar una foto
- Guardar

**Opción B: Editar mascota existente**
- Clic en "✏️ Editar Datos" en una mascota
- Seleccionar una foto
- Guardar

### 4. Revisar Logs

#### En la Consola del Navegador (Frontend):
Deberías ver algo como:
```
📷 Foto incluida en la petición: {name: "perro.jpg", type: "image/jpeg", size: 123456}
📤 Enviando datos al backend
  name: Luna
  species: dog
  breed: Labrador
  gender: male
  weight: 25
  photo: [File] perro.jpg (image/jpeg, 123456 bytes)
📡 Respuesta del servidor: 201
✅ Mascota registrada exitosamente
```

#### En el Terminal del Backend (Django):
Deberías ver algo como:
```
INFO Creating pet. Files in request: <MultiValueDict: {'photo': [<InMemoryUploadedFile: perro.jpg (image/jpeg)>]}>
INFO Data in request: <QueryDict: ...>
INFO Pet created successfully with photo: pets/perro_abc123.jpg
```

## 🚨 Problemas Comunes

### Problema 1: No se ve el archivo en el FormData
**Síntoma**: En la consola no aparece la línea con `[File]`

**Causa**: El archivo no se está capturando del input

**Solución**: Verificar que el `handlePhotoChange` esté funcionando
```javascript
// Verificar en AddPetModal.js
const handlePhotoChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    console.log('Archivo seleccionado:', file);
    setPhotoFile(file);
  }
};
```

### Problema 2: Error 415 (Unsupported Media Type)
**Síntoma**: Backend responde con código 415

**Causa**: Headers incorrectos

**Solución**: Ya corregido - NO incluir `Content-Type` en headers al enviar FormData

### Problema 3: Error 404 al mostrar la imagen
**Síntoma**: Imagen se guarda pero da 404 al cargar

**Causas posibles**:
1. Servidor no reiniciado después de cambios
2. URL de media no configurada correctamente
3. Archivo no tiene permisos correctos

**Soluciones**:
```bash
# 1. Verificar que la imagen se guardó
ls -la backend/media/pets/

# 2. Verificar permisos
chmod 755 backend/media
chmod 755 backend/media/pets
chmod 644 backend/media/pets/*

# 3. Reiniciar servidor
cd backend
python3 manage.py runserver
```

### Problema 4: CORS bloquea la imagen
**Síntoma**: Error de CORS en consola

**Solución**: Agregar configuración de CORS para archivos media en `settings.py`:
```python
CORS_ALLOW_ALL_ORIGINS = True  # Solo para desarrollo
```

## 🧪 Prueba Manual de la Ruta Media

1. Guardar una imagen de prueba:
```bash
cd backend/media/pets
curl -o test.jpg https://placekitten.com/200/200
```

2. Verificar que se puede acceder:
- En el navegador: `http://localhost:8000/media/pets/test.jpg`
- Debería mostrar la imagen

Si esto funciona, el problema está en cómo se guarda la imagen desde Django.

## 📝 Información que Necesito

Si el problema persiste, copia y envía:

1. **Logs de la Consola del Navegador** (completos)
2. **Logs del Terminal de Django** (completos)
3. **Contenido de la carpeta media**:
   ```bash
   ls -laR backend/media/
   ```
4. **URL exacta que está intentando cargar** (la que da 404)
5. **Captura de pantalla del error en Network**:
   - F12 → Network → filtrar por "media" → ver el request que falla

## 🎯 Siguiente Paso

1. Reinicia el servidor backend
2. Abre la consola del navegador
3. Intenta subir una foto
4. Copia TODOS los logs que aparezcan
5. Envíamelos para diagnosticar

---

## Estado Actual del Código

### Archivos Modificados:
- ✅ `backend/pets/models.py` - ImageField configurado
- ✅ `backend/pets/serializers.py` - Manejo robusto de photo_url
- ✅ `backend/pets/views.py` - Logging agregado + parsers configurados
- ✅ `backend/arkaiv_pets/settings.py` - MEDIA config + Logging config
- ✅ `backend/arkaiv_pets/urls.py` - URLs de media configuradas
- ✅ `src/components/AddPetModal.js` - Input de foto + preview
- ✅ `src/components/DataManager.js` - FormData + logging detallado
- ✅ `src/components/OwnerDashboard.js` - Display de fotos
- ✅ `backend/media/pets/` - Carpeta creada

### Migraciones:
- ✅ 0004 - Cambio de URLField a ImageField
- ✅ 0005 - Limpieza de datos antiguos

Todo el código está en su lugar. El problema probablemente es de configuración o permisos.

