from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from .views import ReactAppView

urlpatterns = [
    # Admin debe estar primero
    path('admin/', admin.site.urls),
    # API debe estar segundo
    path('api/', include('pets.urls')),
    # React app en la raíz - solo captura raíz y rutas que no sean admin/api/static
    path('', ReactAppView.as_view(), name='react_home'),
]

# Servir archivos estáticos en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
