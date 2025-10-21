class DebugAuthMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Log headers
        auth_header = request.headers.get('Authorization', 'No Authorization header')
        print(f"🔍 DEBUG - Authorization header: {auth_header}")
        print(f"🔍 DEBUG - User before: {request.user}")
        
        response = self.get_response(request)
        
        print(f"🔍 DEBUG - User after: {request.user}")
        
        return response

