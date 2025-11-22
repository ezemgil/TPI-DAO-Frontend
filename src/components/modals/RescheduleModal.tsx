import { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, Loader2, Calendar as CalendarIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMedicoHorarios } from "@/hooks/queries/useMedicos";
import { useTurnos } from "@/hooks/queries/useTurnos";
import { useReprogramarTurno } from "@/hooks/mutations/useTurnoMutations";
import { Turno } from "@/api/types";
import { toast } from "sonner";
import { format, parse, isBefore, isAfter, addMinutes, startOfDay } from "date-fns";
import { es } from "date-fns/locale";

const DURACION_TURNO_MINUTOS = 30;

const DIAS_MAP: Record<number, string> = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

interface RescheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Turno | null;
}

export function RescheduleModal({ open, onOpenChange, appointment }: RescheduleModalProps) {
  const [formData, setFormData] = useState({
    fecha: null as Date | null,
    hora: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [openDate, setOpenDate] = useState(false);
  const [openTime, setOpenTime] = useState(false);

  // Obtener horarios del médico
  const { data: horariosData, isLoading: loadingHorarios } = useMedicoHorarios(
    appointment?.id_medico || 0
  );

  // Obtener turnos del médico en la fecha seleccionada
  const { data: turnosData } = useTurnos(
    appointment?.id_medico && formData.fecha
      ? {
          id_medico: appointment.id_medico,
          fecha: format(formData.fecha, "yyyy-MM-dd"),
          per_page: 100,
        }
      : undefined
  );

  // Mutation
  const reprogramarTurnoMutation = useReprogramarTurno();

  const horarios = horariosData || [];
  const turnosOcupados = turnosData?.items || [];

  // Efecto para limpiar el formulario al cerrar
  useEffect(() => {
    if (!open) {
      setFormData({
        fecha: null,
        hora: "",
      });
      setErrors({});
      setOpenDate(false);
      setOpenTime(false);
    }
  }, [open]);

  // Determinar qué días de la semana están disponibles según horarios del médico
  const diasDisponibles = useMemo(() => {
    if (!horarios.length) return new Set<number>();
    const dias = new Set<number>();
    horarios.forEach(horario => {
      const diaNombre = horario.dia_semana;
      const diaNumero = Object.entries(DIAS_MAP).find(([_, nombre]) => nombre === diaNombre)?.[0];
      if (diaNumero) {
        dias.add(parseInt(diaNumero));
      }
    });
    return dias;
  }, [horarios]);

  // Deshabilitar fechas en el calendario
  const disabledDates = (date: Date) => {
    const today = startOfDay(new Date());

    // No permitir fechas pasadas
    if (isBefore(startOfDay(date), today)) {
      return true;
    }

    // Verificar si el día de la semana está disponible
    const diaSemana = date.getDay();
    return !diasDisponibles.has(diaSemana);
  };

  // Generar bloques de tiempo disponibles para la fecha seleccionada
  const bloquesDisponibles = useMemo(() => {
    if (!formData.fecha || !horarios.length) return [];

    const diaSemana = formData.fecha.getDay();
    const diaNombre = DIAS_MAP[diaSemana];

    // Filtrar horarios del día seleccionado
    const horariosDelDia = horarios.filter(h => h.dia_semana === diaNombre);
    if (!horariosDelDia.length) return [];

    const bloques: string[] = [];
    const now = new Date();
    const fechaSeleccionada = startOfDay(formData.fecha);
    const hoy = startOfDay(now);
    const esHoy = fechaSeleccionada.getTime() === hoy.getTime();

    // Obtener turnos ocupados (solo los no cancelados/reprogramados)
    const turnosOcupadosHoy = turnosOcupados.filter(t => {
      const estadoNombre = t.estado?.nombre || "";
      return !["Cancelado", "Reprogramado"].includes(estadoNombre);
    });

    horariosDelDia.forEach(horario => {
      try {
        const horaDesde = parse(horario.hora_desde, "HH:mm", formData.fecha!);
        const horaHasta = parse(horario.hora_hasta, "HH:mm", formData.fecha!);

        let bloqueActual = horaDesde;

        while (isBefore(bloqueActual, horaHasta)) {
          const bloqueFin = addMinutes(bloqueActual, DURACION_TURNO_MINUTOS);

          // Verificar que el bloque completo esté dentro del horario
          if (isAfter(bloqueFin, horaHasta)) {
            break;
          }

          const horaStr = format(bloqueActual, "HH:mm");

          // Si es hoy, verificar que el bloque no haya pasado
          let bloqueValido = true;
          if (esHoy) {
            const bloqueDateTime = new Date(formData.fecha);
            const [hours, minutes] = horaStr.split(':').map(Number);
            bloqueDateTime.setHours(hours, minutes, 0, 0);

            // No permitir bloques que ya comenzaron
            if (isBefore(bloqueDateTime, now)) {
              bloqueValido = false;
            }
          }

          // Verificar que no esté ocupado
          if (bloqueValido) {
            const estaOcupado = turnosOcupadosHoy.some(turno => {
              const turnoHora = turno.hora.substring(0, 5); // HH:mm
              return turnoHora === horaStr;
            });

            if (!estaOcupado) {
              bloques.push(horaStr);
            }
          }

          bloqueActual = bloqueFin;
        }
      } catch (error) {
        console.error("Error procesando horario:", error);
      }
    });

    return bloques.sort();
  }, [formData.fecha, horarios, turnosOcupados]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fecha) {
      newErrors.fecha = "Debe seleccionar una fecha";
    }
    if (!formData.hora) {
      newErrors.hora = "Debe seleccionar una hora";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !appointment) {
      return;
    }

    try {
      await reprogramarTurnoMutation.mutateAsync({
        id: appointment.id_turno,
        data: {
          nueva_fecha: format(formData.fecha!, "yyyy-MM-dd"),
          nueva_hora: formData.hora,
        }
      });
      toast.success("Turno reprogramado exitosamente");
      onOpenChange(false);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || "Error al reprogramar el turno";
      toast.error(errorMessage);
    }
  };

  // Manejar cambio de fecha
  const handleDateChange = (date: Date | undefined) => {
    setFormData({
      fecha: date || null,
      hora: "" // Resetear hora al cambiar fecha
    });
    setOpenDate(false);
  };

  if (!appointment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Reprogramar Turno</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Seleccione una nueva fecha y hora para reprogramar el turno.
          </DialogDescription>
        </DialogHeader>

        {/* Información del turno actual */}
        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
          <h4 className="font-medium text-sm">Turno actual:</h4>
          <div className="text-sm space-y-1">
            <p><span className="text-muted-foreground">Paciente:</span> {appointment.paciente ? `${appointment.paciente.apellido}, ${appointment.paciente.nombre}` : 'N/A'}</p>
            <p><span className="text-muted-foreground">Médico:</span> Dr. {appointment.medico?.apellido || 'N/A'}</p>
            <p><span className="text-muted-foreground">Fecha:</span> {new Date(appointment.fecha).toLocaleDateString("es-AR")} - {appointment.hora}</p>
          </div>
        </div>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fecha" className={errors.fecha ? "text-destructive" : ""}>Nueva Fecha *</Label>
              <Popover open={openDate} onOpenChange={setOpenDate}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.fecha && "text-muted-foreground",
                      errors.fecha && "border-destructive"
                    )}
                    disabled={loadingHorarios}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.fecha ? (
                      format(formData.fecha, "PPP", { locale: es })
                    ) : (
                      "Seleccionar fecha..."
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.fecha || undefined}
                    onSelect={handleDateChange}
                    disabled={disabledDates}
                    initialFocus
                    locale={es}
                  />
                </PopoverContent>
              </Popover>
              {errors.fecha && <p className="text-xs text-destructive">{errors.fecha}</p>}
              {!loadingHorarios && horarios.length === 0 && (
                <p className="text-xs text-amber-600">El médico no tiene horarios configurados</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="hora" className={errors.hora ? "text-destructive" : ""}>Nueva Hora *</Label>
              <Popover open={openTime} onOpenChange={setOpenTime}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.hora && "text-muted-foreground",
                      errors.hora && "border-destructive"
                    )}
                    disabled={!formData.fecha}
                  >
                    <Clock className="mr-2 h-4 w-4" />
                    {formData.hora ? (
                      formData.hora
                    ) : formData.fecha ? (
                      "Seleccionar hora..."
                    ) : (
                      "Primero seleccione una fecha"
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[280px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Buscar hora..." />
                    <CommandList>
                      <CommandEmpty>
                        {bloquesDisponibles.length === 0
                          ? "No hay horarios disponibles para esta fecha"
                          : "No se encontraron horarios"}
                      </CommandEmpty>
                      <CommandGroup>
                        {bloquesDisponibles.map((hora) => (
                          <CommandItem
                            key={hora}
                            value={hora}
                            onSelect={() => {
                              setFormData({ ...formData, hora });
                              setOpenTime(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                formData.hora === hora ? "opacity-100" : "opacity-0"
                              )}
                            />
                            <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{hora}</span>
                            <span className="ml-2 text-xs text-muted-foreground">
                              (30 min)
                            </span>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.hora && <p className="text-xs text-destructive">{errors.hora}</p>}
              {formData.fecha && bloquesDisponibles.length === 0 && (
                <p className="text-xs text-amber-600">No hay horarios disponibles para esta fecha</p>
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={reprogramarTurnoMutation.isPending}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={reprogramarTurnoMutation.isPending}>
            {reprogramarTurnoMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Reprogramar Turno
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}