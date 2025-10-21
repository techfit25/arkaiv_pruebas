from django.utils.deprecation import MiddlewareMixin

class DisableCSRFForAPIMiddleware(MiddlewareMixin):
    """Disable CSRF for API endpoints"""
    
    def process_request(self, request):
        # Excluir las rutas de API del check CSRF
        if request.path.startswith('/api/'):
            setattr(request, '_dont_enforce_csrf_checks', True)

