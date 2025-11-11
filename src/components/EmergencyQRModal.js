import React, { useEffect, useRef } from 'react';
import './Modal.css';

const EmergencyQRModal = ({ pet, onClose }) => {
  const qrCanvasRef = useRef(null);

  useEffect(() => {
    generateQRCode();
  }, []);

  const generateQRCode = () => {
    // Crear URL con información de emergencia
    const emergencyURL = `${window.location.origin}/emergency/${pet.id}`;
    
    // Usar API de QR code (puedes usar una librería como qrcode.react o una API)
    // Por ahora usamos la API de Google Charts (simple y sin dependencias)
    const qrSize = 300;
    const qrCodeURL = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(emergencyURL)}`;
    
    if (qrCanvasRef.current) {
      qrCanvasRef.current.src = qrCodeURL;
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = qrCanvasRef.current.src;
    link.download = `QR_Emergencia_${pet.name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  // Obtener contacto principal
  const primaryContact = pet.emergency_contacts?.find(c => c.is_primary) || pet.emergency_contacts?.[0];
  const primaryVet = pet.veterinarians?.find(v => v.is_primary) || pet.veterinarians?.[0];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large-modal qr-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🆘 QR de Emergencia</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-form">
          <div className="qr-container">
            <div className="qr-card">
              <div className="qr-header">
                <h3>🐾 {pet.name}</h3>
                <p className="qr-subtitle">Mascota con Información de Emergencia</p>
              </div>

              <div className="qr-code-wrapper">
                <img 
                  ref={qrCanvasRef}
                  alt="QR Code"
                  className="qr-code-image"
                />
              </div>

              <div className="qr-info">
                <div className="qr-info-section">
                  <h4>📋 Información Básica</h4>
                  <p><strong>Nombre:</strong> {pet.name}</p>
                  <p><strong>Especie:</strong> {pet.species_display || pet.species}</p>
                  <p><strong>Raza:</strong> {pet.breed}</p>
                  {pet.chip_number && <p><strong>Chip:</strong> {pet.chip_number}</p>}
                </div>

                {primaryContact && (
                  <div className="qr-info-section emergency">
                    <h4>📞 Contacto de Emergencia</h4>
                    <p><strong>{primaryContact.name}</strong></p>
                    <p className="phone-number">{primaryContact.phone}</p>
                    <p className="relationship">{primaryContact.relationship}</p>
                  </div>
                )}

                {primaryVet && (
                  <div className="qr-info-section">
                    <h4>🏥 Veterinario</h4>
                    <p><strong>{primaryVet.name}</strong></p>
                    {primaryVet.clinic && <p>{primaryVet.clinic}</p>}
                    {primaryVet.phone && <p className="phone-number">{primaryVet.phone}</p>}
                  </div>
                )}

                {pet.allergies && pet.allergies.length > 0 && (
                  <div className="qr-info-section alert">
                    <h4>⚠️ Alergias Importantes</h4>
                    {pet.allergies.slice(0, 3).map((allergy, index) => (
                      <p key={index}>• {allergy.name}</p>
                    ))}
                  </div>
                )}
              </div>

              <div className="qr-footer">
                <p className="scan-instruction">Escanea este código para acceder a la información completa de emergencia</p>
              </div>
            </div>
          </div>

          <div className="info-box">
            <p>💡 <strong>¿Cómo usar este QR?</strong></p>
            <ul>
              <li>Descarga e imprime el QR</li>
              <li>Colócalo en el collar o placa de {pet.name}</li>
              <li>En caso de emergencia, cualquier persona puede escanear el código</li>
              <li>El QR mostrará información de contacto y médica importante</li>
            </ul>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cerrar
            </button>
            <button type="button" className="btn-secondary" onClick={handlePrint}>
              🖨️ Imprimir
            </button>
            <button type="button" className="btn-primary" onClick={handleDownload}>
              📥 Descargar QR
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .qr-modal .qr-container {
          display: flex;
          justify-content: center;
          margin: 20px 0;
        }

        .qr-card {
          background: white;
          border: 2px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 24px;
          max-width: 400px;
          box-shadow: var(--shadow-lg);
        }

        .qr-header {
          text-align: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 2px solid var(--border-light);
        }

        .qr-header h3 {
          margin: 0 0 8px 0;
          font-size: 28px;
          color: var(--primary);
        }

        .qr-subtitle {
          margin: 0;
          color: var(--text-secondary);
          font-size: 14px;
        }

        .qr-code-wrapper {
          display: flex;
          justify-content: center;
          padding: 20px;
          background: var(--bg-main);
          border-radius: var(--radius-md);
          margin-bottom: 20px;
        }

        .qr-code-image {
          width: 300px;
          height: 300px;
          border: 4px solid white;
          border-radius: var(--radius-sm);
        }

        .qr-info {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .qr-info-section {
          padding: 12px;
          background: var(--bg-hover);
          border-radius: var(--radius-md);
          border-left: 4px solid var(--primary);
        }

        .qr-info-section.emergency {
          background: #fef3c7;
          border-left-color: #f59e0b;
        }

        .qr-info-section.alert {
          background: #fee2e2;
          border-left-color: #ef4444;
        }

        .qr-info-section h4 {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: var(--text-primary);
        }

        .qr-info-section p {
          margin: 4px 0;
          font-size: 13px;
          color: var(--text-secondary);
        }

        .phone-number {
          font-weight: 600;
          color: var(--primary);
          font-size: 14px !important;
        }

        .relationship {
          font-size: 12px !important;
          color: var(--text-muted);
        }

        .qr-footer {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid var(--border-light);
          text-align: center;
        }

        .scan-instruction {
          margin: 0;
          font-size: 12px;
          color: var(--text-muted);
        }

        .info-box ul {
          margin: 8px 0 0 0;
          padding-left: 20px;
        }

        .info-box li {
          margin: 4px 0;
          font-size: 14px;
        }

        @media print {
          .modal-overlay {
            background: white;
          }
          
          .modal-header,
          .modal-actions,
          .info-box,
          .modal-close {
            display: none !important;
          }

          .qr-card {
            border: 2px solid #000;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
};

export default EmergencyQRModal;
