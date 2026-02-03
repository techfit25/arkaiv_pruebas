from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('pets.urls')),
]

# Servir archivos estáticos y multimedia en desarrollo
if settings.DEBUG:
    from django.views.static import serve
    from .views import ReactAppView
    import re
    
    # Servir archivos estáticos del build de React
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    
    # Servir assets del root del build (favicon, logo, manifest, etc.)
    BUILD_DIR = settings.BASE_DIR.parent / 'build'
    urlpatterns += [
        path('favicon.ico', serve, {'document_root': BUILD_DIR, 'path': 'favicon.ico'}),
        path('logo-arkaiv.png', serve, {'document_root': BUILD_DIR, 'path': 'logo-arkaiv.png'}),
        path('manifest.json', serve, {'document_root': BUILD_DIR, 'path': 'manifest.json'}),
    ]
    
    # React app como catch-all (debe ir al final)
    urlpatterns += [
        path('', ReactAppView.as_view(), name='react_home'),
    ]
