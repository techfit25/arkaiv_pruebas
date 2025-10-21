import React, { useState } from 'react';
import './ReminderCalendar.css';

const ReminderCalendar = ({ pets, onClose }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Asegurar que pets sea un array
  const safePets = Array.isArray(pets) ? pets : (pets ? [pets] : []);

  // Función para obtener días del mes
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek, year, month };
  };

  // Obtener todos los recordatorios de TODAS las mascotas
  const getAllReminders = () => {
    const reminders = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    safePets.forEach(pet => {
      // Recordatorios de desparasitación
      if (pet.deworming_records) {
        pet.deworming_records.forEach(deworming => {
          if (deworming.next_due_date) {
            reminders.push({
              date: new Date(deworming.next_due_date),
              type: 'deworming',
              title: `${pet.name}: Desparasitación (${deworming.product_name})`,
              icon: '🪱',
              petName: pet.name
            });
          }
        });
      }

      // Recordatorios de vacunas (refuerzos)
      if (pet.vaccine_records) {
        pet.vaccine_records.forEach(vaccine => {
          if (vaccine.booster_1_date) {
            reminders.push({
              date: new Date(vaccine.booster_1_date),
              type: 'vaccine',
              title: `${pet.name}: 1er Refuerzo ${vaccine.vaccine_name}`,
              icon: '💉',
              petName: pet.name
            });
          }
          if (vaccine.booster_2_date) {
            reminders.push({
              date: new Date(vaccine.booster_2_date),
              type: 'vaccine',
              title: `${pet.name}: 2do Refuerzo ${vaccine.vaccine_name}`,
              icon: '💉',
              petName: pet.name
            });
          }
        });
      }

      // Citas de seguimiento
      if (pet.health_records) {
        pet.health_records.forEach(record => {
          if (record.next_due_date) {
            reminders.push({
              date: new Date(record.next_due_date),
              type: 'checkup',
              title: `${pet.name}: Cita de seguimiento`,
              icon: '🏥',
              petName: pet.name
            });
          }
        });
      }
    });

    return reminders;
  };

  const allReminders = getAllReminders();

  // Agrupar recordatorios por fecha
  const getRemindersByDate = (year, month, day) => {
    return allReminders.filter(reminder => {
      const reminderDate = reminder.date;
      return reminderDate.getFullYear() === year &&
             reminderDate.getMonth() === month &&
             reminderDate.getDate() === day;
    });
  };

  // Navegación de meses
  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
  };

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth);
  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
                      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content calendar-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📅 Calendario de Recordatorios{safePets.length === 1 ? ` - ${safePets[0].name}` : ` (${safePets.length} mascotas)`}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="calendar-container">
          {/* Navegación del calendario */}
          <div className="calendar-navigation">
            <button className="nav-btn" onClick={previousMonth}>
              ◀ Anterior
            </button>
            <h3 className="current-month">
              {monthNames[month]} {year}
            </h3>
            <button className="nav-btn" onClick={nextMonth}>
              Siguiente ▶
            </button>
          </div>

          <button className="today-btn" onClick={goToToday}>
            📍 Ir a Hoy
          </button>

          {/* Días de la semana */}
          <div className="calendar-weekdays">
            {dayNames.map(day => (
              <div key={day} className="weekday">{day}</div>
            ))}
          </div>

          {/* Días del mes */}
          <div className="calendar-days">
            {/* Espacios vacíos antes del primer día */}
            {Array.from({ length: startingDayOfWeek }).map((_, index) => (
              <div key={`empty-${index}`} className="calendar-day empty"></div>
            ))}

            {/* Días del mes */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const currentDate = new Date(year, month, day);
              currentDate.setHours(0, 0, 0, 0);
              
              const isToday = currentDate.getTime() === today.getTime();
              const isPast = currentDate < today;
              const reminders = getRemindersByDate(year, month, day);
              const hasReminders = reminders.length > 0;

              return (
                <div
                  key={day}
                  className={`calendar-day ${isToday ? 'today' : ''} ${isPast ? 'past' : ''} ${hasReminders ? 'has-reminders' : ''}`}
                >
                  <div className="day-number">{day}</div>
                  {hasReminders && (
                    <div className="day-reminders">
                      {reminders.map((reminder, idx) => (
                        <div key={idx} className={`reminder-dot ${reminder.type}`} title={reminder.title}>
                          <span className="reminder-icon">{reminder.icon}</span>
                          <span className="reminder-text">{reminder.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Leyenda */}
          <div className="calendar-legend">
            <h4>Leyenda:</h4>
            <div className="legend-items">
              <div className="legend-item">
                <span className="legend-dot deworming">🪱</span>
                <span>Desparasitación</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot vaccine">💉</span>
                <span>Vacuna/Refuerzo</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot checkup">🏥</span>
                <span>Cita de seguimiento</span>
              </div>
            </div>
          </div>

          {/* Resumen de recordatorios */}
          <div className="reminders-summary">
            <h4>Próximos Recordatorios:</h4>
            {allReminders
              .filter(r => r.date >= today)
              .sort((a, b) => a.date - b.date)
              .slice(0, 5)
              .map((reminder, idx) => {
                const daysUntil = Math.ceil((reminder.date - today) / (1000 * 60 * 60 * 24));
                return (
                  <div key={idx} className="summary-item">
                    <span className="summary-icon">{reminder.icon}</span>
                    <span className="summary-text">{reminder.title}</span>
                    <span className="summary-date">
                      {daysUntil === 0 ? 'Hoy' : daysUntil === 1 ? 'Mañana' : `En ${daysUntil} días`}
                    </span>
                  </div>
                );
              })}
            {allReminders.filter(r => r.date >= today).length === 0 && (
              <p className="no-reminders">🎉 ¡No hay recordatorios pendientes!</p>
            )}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-primary" onClick={onClose}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReminderCalendar;
