"""
Utilidades para envío de emails.
"""
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
import logging

logger = logging.getLogger(__name__)


def send_welcome_email(user, password):
    """
    Envía email de bienvenida a un nuevo dueño creado por una guardería.
    
    Args:
        user: Usuario de Django recién creado
        password: Contraseña temporal generada
    
    Returns:
        bool: True si se envió correctamente, False en caso contrario
    """
    try:
        subject = '🐾 ¡Bienvenido a Arkaiv Pets!'
        
        # Obtener nombre del negocio de la guardería que lo creó
        daycare_name = "una guardería asociada"
        
        message = f"""
¡Hola {user.first_name or user.username}!

{daycare_name} te ha registrado en Arkaiv Pets, la plataforma para gestionar la salud y cuidado de tus mascotas.

Tus credenciales de acceso son:
- Email: {user.email}
- Contraseña temporal: {password}

Por favor, cambia tu contraseña después de iniciar sesión por primera vez.

Con Arkaiv Pets podrás:
✅ Ver el historial médico de tus mascotas
✅ Recibir recordatorios de vacunas y desparasitaciones
✅ Hacer reservas en guarderías
✅ Generar QR de emergencia

¡Gracias por unirte a nuestra comunidad!

Saludos,
El equipo de Arkaiv Pets
        """
        
        html_message = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
        .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
        .credentials {{ background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }}
        .feature {{ padding: 8px 0; }}
        .feature::before {{ content: "✅ "; }}
        .footer {{ text-align: center; padding: 20px; color: #666; font-size: 12px; }}
        .btn {{ display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🐾 ¡Bienvenido a Arkaiv Pets!</h1>
        </div>
        <div class="content">
            <p>¡Hola <strong>{user.first_name or user.username}</strong>!</p>
            
            <p>{daycare_name} te ha registrado en Arkaiv Pets, la plataforma para gestionar la salud y cuidado de tus mascotas.</p>
            
            <div class="credentials">
                <h3>📧 Tus credenciales de acceso:</h3>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Contraseña temporal:</strong> {password}</p>
                <p><em>⚠️ Por favor, cambia tu contraseña después de iniciar sesión.</em></p>
            </div>
            
            <h3>Con Arkaiv Pets podrás:</h3>
            <div class="feature">Ver el historial médico de tus mascotas</div>
            <div class="feature">Recibir recordatorios de vacunas y desparasitaciones</div>
            <div class="feature">Hacer reservas en guarderías</div>
            <div class="feature">Generar QR de emergencia</div>
            
            <p style="margin-top: 30px;">¡Gracias por unirte a nuestra comunidad!</p>
        </div>
        <div class="footer">
            <p>Saludos,<br>El equipo de Arkaiv Pets</p>
        </div>
    </div>
</body>
</html>
        """
        
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL if hasattr(settings, 'DEFAULT_FROM_EMAIL') else 'noreply@arkaiv.com',
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        logger.info(f"Email de bienvenida enviado a {user.email}")
        return True
        
    except Exception as e:
        logger.error(f"Error enviando email a {user.email}: {str(e)}")
        return False


def generate_temp_password(length=12):
    """
    Genera una contraseña temporal aleatoria.
    
    Args:
        length: Longitud de la contraseña
    
    Returns:
        str: Contraseña generada
    """
    import string
    import secrets
    
    # Asegurar que tenga al menos un carácter de cada tipo
    lowercase = string.ascii_lowercase
    uppercase = string.ascii_uppercase
    digits = string.digits
    
    # Generar contraseña
    password = [
        secrets.choice(lowercase),
        secrets.choice(uppercase),
        secrets.choice(digits),
    ]
    
    # Completar el resto
    all_chars = lowercase + uppercase + digits
    password.extend(secrets.choice(all_chars) for _ in range(length - 3))
    
    # Mezclar
    secrets.SystemRandom().shuffle(password)
    
    return ''.join(password)
