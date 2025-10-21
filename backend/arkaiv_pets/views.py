import os
from django.views.generic import TemplateView
from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.shortcuts import render

@method_decorator(csrf_exempt, name='dispatch')
class ReactAppView(TemplateView):
    template_name = 'index.html'
    
    def get(self, request, *args, **kwargs):
        # Si es una ruta de la API, no servir React
        if request.path.startswith('/api/'):
            return HttpResponse(status=404)
        
        # Para todas las demás rutas, servir React
        return render(request, 'index.html')
