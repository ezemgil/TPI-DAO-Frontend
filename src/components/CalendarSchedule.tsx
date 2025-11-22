import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import { EventInput } from '@fullcalendar/core';

interface Horario {
  dia_semana: string;
  hora_inicio: string;
  hora_fin: string;
}

interface CalendarScheduleProps {
  horarios: Horario[];
}

const DIAS_MAP: Record<string, number> = {
  "Domingo": 0,
  "Lunes": 1,
  "Martes": 2,
  "Miércoles": 3,
  "Jueves": 4,
  "Viernes": 5,
  "Sábado": 6,
};

export default function CalendarSchedule({ horarios }: CalendarScheduleProps) {
  // Convertir horarios a eventos de FullCalendar
  const events: EventInput[] = horarios.map((h, index) => {
    const diaNum = DIAS_MAP[h.dia_semana];
    
    // Crear fechas para la semana actual empezando desde el lunes
    const hoy = new Date();
    const diaSemana = hoy.getDay();
    const diffAlLunes = diaSemana === 0 ? -6 : 1 - diaSemana;
    const primerLunes = new Date(hoy);
    primerLunes.setDate(hoy.getDate() + diffAlLunes);
    
    // Calcular el día específico
    const fechaEvento = new Date(primerLunes);
    fechaEvento.setDate(primerLunes.getDate() + (diaNum === 0 ? 6 : diaNum - 1));
    
    // Formatear la fecha como YYYY-MM-DD
    const fechaStr = fechaEvento.toISOString().split('T')[0];
    
    return {
      id: `${index}`,
      title: 'Atención',
      startTime: h.hora_inicio,
      endTime: h.hora_fin,
      daysOfWeek: [diaNum],
      startRecur: fechaStr,
      backgroundColor: '#ec4899',
      borderColor: '#db2777',
      textColor: '#ffffff',
    };
  });

  return (
    <div className="fullcalendar-container">
      <FullCalendar
            plugins={[timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            locale={esLocale}
            headerToolbar={{
              left: '',
              center: '',
              right: ''
            }}
            allDaySlot={false}
            slotMinTime="00:00:00"
            slotMaxTime="24:00:00"
            slotDuration="01:00:00"
            slotLabelInterval="01:00:00"
            expandRows={false}
            height={520}
            contentHeight={480}
            events={events}
            dayHeaderFormat={{ weekday: 'short' }}
            slotLabelFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            }}
            eventTimeFormat={{
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            }}
            nowIndicator={false}
            weekends={true}
            editable={false}
            selectable={false}
            selectMirror={false}
            dayMaxEvents={true}
            eventDisplay="block"
            stickyHeaderDates={true}
          />

        <style>{`
          .fullcalendar-container .fc {
            font-family: inherit;
            font-size: 0.875rem;
          }
          
          .fullcalendar-container .fc-theme-standard td,
          .fullcalendar-container .fc-theme-standard th {
            border-color: hsl(var(--border));
          }
          
          .fullcalendar-container .fc-theme-standard .fc-scrollgrid {
            border-color: hsl(var(--border));
          }
          
          .fullcalendar-container .fc .fc-col-header-cell {
            background-color: hsl(var(--muted));
            font-weight: 600;
            padding: 0.5rem 0.25rem;
            font-size: 0.75rem;
          }
          
          .fullcalendar-container .fc .fc-timegrid-slot {
            height: 2.2rem;
          }
          
          .fullcalendar-container .fc .fc-timegrid-slot-label {
            vertical-align: middle;
            font-size: 0.75rem;
            padding: 0 0.25rem;
          }
          
          .fullcalendar-container .fc-event {
            border-radius: 0.375rem;
            padding: 0.25rem 0.5rem;
            font-size: 0.8rem;
            border: none;
            box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
            transition: all 0.2s ease;
            cursor: default;
          }
          
          .fullcalendar-container .fc-event:hover {
            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
            transform: translateY(-1px);
          }
          
          .fullcalendar-container .fc-event-title {
            font-weight: 600;
            letter-spacing: 0.025em;
          }
          
          .fullcalendar-container .fc-event-time {
            font-size: 0.7rem;
            opacity: 0.9;
            font-weight: 500;
          }
          
          .fullcalendar-container .fc-toolbar-title {
            font-size: 1rem;
            font-weight: 600;
          }
          
          .fullcalendar-container .fc-timegrid-axis {
            background-color: hsl(var(--muted) / 0.5);
          }
          
          .fullcalendar-container .fc-day-today {
            background-color: transparent !important;
          }
          
          .fullcalendar-container .fc-timegrid-col.fc-day-today {
            background-color: hsl(var(--accent) / 0.1);
          }
          
          .fullcalendar-container .fc-scrollgrid-sync-table {
            height: 100% !important;
          }
          
          .fullcalendar-container .fc-scroller {
            overflow-y: auto !important;
            overflow-x: hidden !important;
          }
          
          .fullcalendar-container .fc-scroller::-webkit-scrollbar {
            width: 6px;
          }
          
          .fullcalendar-container .fc-scroller::-webkit-scrollbar-track {
            background: transparent;
          }
          
          .fullcalendar-container .fc-scroller::-webkit-scrollbar-thumb {
            background: hsl(var(--border));
            border-radius: 3px;
          }
          
          .fullcalendar-container .fc-scroller::-webkit-scrollbar-thumb:hover {
            background: hsl(var(--muted-foreground) / 0.5);
          }
          
          .fullcalendar-container .fc-timegrid-divider {
            display: none;
          }
        `}</style>
    </div>
  );
}
