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
import { Textarea } from "@/components/ui/textarea";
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
import { Check, ChevronsUpDown, Loader2, Calendar as CalendarIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { usePacientes } from "@/hooks/queries/usePacientes";
import { useMedicos, useMedicoHorarios } from "@/hooks/queries/useMedicos";
import { useEspecialidades } from "@/hooks/queries/useEspecialidades";
import { useTurnos } from "@/hooks/queries/useTurnos";
import { useCreateTurno, useUpdateTurno } from "@/hooks/mutations/useTurnoMutations";
import { Turno } from "@/api/types";
import { toast } from "sonner";
import { format, parse, isBefore, isAfter, addMinutes, startOfDay, parseISO } from "date-fns";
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

interface NewAppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preselectedPacienteId?: number;
  editMode?: boolean;
  appointmentData?: Turno;
}

export function NewAppointmentModal({ open, onOpenChange, preselectedPacienteId, editMode = false, appointmentData }: NewAppointmentModalProps) {
  const [formData, setFormData] = useState({
    id_paciente: "",
    id_medico: "",
    fecha: null as Date | null,
    hora: "",
    id_especialidad: "",
    observaciones: ""
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [openPatient, setOpenPatient] = useState(false);
  const [openSpecialty, setOpenSpecialty] = useState(false);
  const [openDoctor, setOpenDoctor] = useState(false);
  const [openDate, setOpenDate] = useState(false);
  const [openTime, setOpenTime] = useState(false);

  // Queries
  const { data: pacientesData, isLoading: loadingPacientes } = usePacientes({ per_page: 1000 });
  const { data: medicosData, isLoading: loadingMedicos } = useMedicos({ per_page: 1000 });
  const { data: especialidadesData, isLoading: loadingEspecialidades } = useEspecialidades();
  
  // Obtener horarios del médico seleccionado
  const { data: horariosData, isLoading: loadingHorarios } = useMedicoHorarios(
    formData.id_medico ? parseInt(formData.id_medico) : 0
  );
  
  // Obtener turnos del médico en la fecha seleccionada
  const { data: turnosData } = useTurnos(
    formData.id_medico && formData.fecha
      ? {
          id_medico: parseInt(formData.id_medico),
          fecha: format(formData.fecha, "yyyy-MM-dd"),
          per_page: 100,
        }
      : undefined
  );
  
  // Mutation
  const createTurnoMutation = useCreateTurno();
  const updateTurnoMutation = useUpdateTurno();

  const allPacientes = pacientesData?.items || [];
  const allMedicos = medicosData?.items || [];
  const allEspecialidades = especialidadesData?.items || [];
  const horarios = horariosData || [];
  const turnosOcupados = turnosData?.items || [];

  // Efecto para precargar datos en modo edición
  useEffect(() => {
    if (open && editMode && appointmentData) {
      setFormData({
        id_paciente: appointmentData.id_paciente.toString(),
        id_medico: appointmentData.id_medico.toString(),
        id_especialidad: appointmentData.id_especialidad.toString(),
        fecha: parseISO(appointmentData.fecha),
        hora: appointmentData.hora,
        observaciones: appointmentData.observaciones || ""
      });
    }
  }, [open, editMode, appointmentData]);

  // Efecto para limpiar el formulario al cerrar
  useEffect(() => {
    if (!open) {
      setFormData({
        id_paciente: "",
        id_medico: "",
        fecha: null,
        hora: "",
        id_especialidad: "",
        observaciones: ""
      });
      setErrors({});
      setOpenPatient(false);
      setOpenSpecialty(false);
      setOpenDoctor(false);
      setOpenDate(false);
      setOpenTime(false);
    }
  }, [open]);

  // Resetear fecha y hora cuando cambia el médico (solo en modo creación)
  useEffect(() => {
    if (formData.id_medico && !editMode) {
      setFormData(prev => ({
        ...prev,
        fecha: null,
        hora: ""
      }));
    }
  }, [formData.id_medico, editMode]);

  // Definir valores seleccionados
  const selectedPatient = allPacientes.find(p => p.id_paciente === parseInt(formData.id_paciente));
  const selectedEspecialidad = allEspecialidades.find(e => e.id_especialidad === parseInt(formData.id_especialidad));

  // Filtrar médicos por especialidad
  const filteredDoctors = useMemo(() => {
    if (!formData.id_especialidad) return allMedicos;
    const selectedEspNombre = selectedEspecialidad?.nombre;
    if (!selectedEspNombre) return allMedicos;
    
    return allMedicos.filter(medico => {
      const especialidades = medico.especialidades || '';
      return especialidades.includes(selectedEspNombre);
    });
  }, [formData.id_especialidad, allMedicos, selectedEspecialidad]);

  const selectedDoctor = filteredDoctors.find(d => d.id_medico === parseInt(formData.id_medico));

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
    
    // Si no hay médico seleccionado, deshabilitar todas las fechas futuras
    if (!formData.id_medico) {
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

    if (!formData.id_paciente) {
      newErrors.id_paciente = "Debe seleccionar un paciente";
    }
    if (!formData.id_especialidad) {
      newErrors.id_especialidad = "Debe seleccionar una especialidad";
    }
    if (!formData.id_medico) {
      newErrors.id_medico = "Debe seleccionar un médico";
    }
    if (!formData.fecha) {
      newErrors.fecha = "Debe seleccionar una fecha";
    }
    if (!formData.hora) {
      newErrors.hora = "Debe seleccionar una hora";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    // Do not allow updating a cancelled or ausente appointment
    const isEditable = !(editMode && appointmentData && (appointmentData.estado?.nombre === 'Cancelado' || appointmentData.estado?.nombre === 'Ausente'));
    if (editMode && !isEditable) {
      toast.error('No se puede modificar un turno cancelado o ausente');
      return;
    }

    try {
      const turnoData = {
        id_paciente: parseInt(formData.id_paciente),
        id_medico: parseInt(formData.id_medico),
        id_especialidad: parseInt(formData.id_especialidad),
        fecha: format(formData.fecha!, "yyyy-MM-dd"),
        hora: formData.hora,
        observaciones: formData.observaciones || undefined,
      };

      if (editMode && appointmentData) {
        await updateTurnoMutation.mutateAsync({ id: appointmentData.id_turno, data: turnoData });
        toast.success("Turno actualizado exitosamente");
      } else {
        await createTurnoMutation.mutateAsync(turnoData);
        toast.success("Turno creado exitosamente");
      }
      
      onOpenChange(false);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || "Error al guardar el turno";
      toast.error(errorMessage);
    }
  };

  const isEditable = !(editMode && appointmentData && (appointmentData.estado?.nombre === 'Cancelado' || appointmentData.estado?.nombre === 'Ausente'));

  // Manejar cambio de especialidad (resetear médico)
  const handleSpecialtyChange = (id_especialidad: string) => {
    setFormData({ 
      ...formData, 
      id_especialidad, 
      id_medico: "",
      fecha: null,
      hora: ""
    });
  };

  // Manejar cambio de fecha
  const handleDateChange = (date: Date | undefined) => {
    setFormData({ 
      ...formData, 
      fecha: date || null,
      hora: "" // Resetear hora al cambiar fecha
    });
    setOpenDate(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">{editMode ? 'Editar Turno' : 'Nuevo Turno'}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {editMode ? 'Modifique los datos del turno según sea necesario.' : 'Complete los datos para agendar un nuevo turno médico.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="id_paciente" className={errors.id_paciente ? "text-destructive" : ""}>Paciente *</Label>
              <Popover open={openPatient} onOpenChange={setOpenPatient}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openPatient}
                    className={cn("w-full justify-between", errors.id_paciente && "border-destructive")}
                    disabled={loadingPacientes}
                  >
                    {loadingPacientes ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Cargando...
                      </span>
                    ) : selectedPatient ? (
                      `${selectedPatient.apellido}, ${selectedPatient.nombre}`
                    ) : (
                      "Buscar paciente..."
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command>
                    <CommandInput placeholder="Buscar por nombre o documento..." />
                    <CommandList>
                      <CommandEmpty>No se encontraron pacientes.</CommandEmpty>
                      <CommandGroup>
                        {allPacientes.map((patient) => (
                          <CommandItem
                            key={patient.id_paciente}
                            value={`${patient.apellido} ${patient.nombre} ${patient.nro_documento}`}
                            onSelect={() => {
                              setFormData({ ...formData, id_paciente: patient.id_paciente.toString() });
                              setOpenPatient(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                formData.id_paciente === patient.id_paciente.toString() ? "opacity-100" : "opacity-0"
                              )}
                            />
                            <div className="flex flex-col">
                              <span className="font-medium">
                                {patient.apellido}, {patient.nombre}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                DNI: {patient.nro_documento}
                              </span>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.id_paciente && <p className="text-xs text-destructive">{errors.id_paciente}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="id_especialidad" className={errors.id_especialidad ? "text-destructive" : ""}>Especialidad *</Label>
              <Popover open={openSpecialty} onOpenChange={setOpenSpecialty}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openSpecialty}
                    className={cn("w-full justify-between", errors.id_especialidad && "border-destructive")}
                    disabled={loadingEspecialidades}
                  >
                    {loadingEspecialidades ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Cargando...
                      </span>
                    ) : selectedEspecialidad ? (
                      selectedEspecialidad.nombre
                    ) : (
                      "Buscar especialidad..."
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                  <Command>
                    <CommandInput placeholder="Buscar especialidad..." />
                    <CommandList>
                      <CommandEmpty>No se encontraron especialidades.</CommandEmpty>
                      <CommandGroup>
                        {allEspecialidades.map((especialidad) => (
                          <CommandItem
                            key={especialidad.id_especialidad}
                            value={especialidad.nombre}
                            onSelect={() => {
                              handleSpecialtyChange(especialidad.id_especialidad.toString());
                              setOpenSpecialty(false);
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                formData.id_especialidad === especialidad.id_especialidad.toString() ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {especialidad.nombre}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.id_especialidad && <p className="text-xs text-destructive">{errors.id_especialidad}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="id_medico" className={errors.id_medico ? "text-destructive" : ""}>Médico *</Label>
            <Popover open={openDoctor} onOpenChange={setOpenDoctor}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={openDoctor}
                  className={cn("w-full justify-between", errors.id_medico && "border-destructive")}
                  disabled={!formData.id_especialidad || loadingMedicos}
                >
                  {loadingMedicos ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Cargando...
                    </span>
                  ) : selectedDoctor ? (
                    `Dr. ${selectedDoctor.apellido} - ${selectedEspecialidad?.nombre}`
                  ) : formData.id_especialidad ? (
                    "Buscar médico..."
                  ) : (
                    "Primero seleccione una especialidad"
                  )}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[400px] p-0">
                <Command>
                  <CommandInput placeholder="Buscar médico..." />
                  <CommandList>
                    <CommandEmpty>No se encontraron médicos.</CommandEmpty>
                    <CommandGroup>
                      {filteredDoctors.map((doctor) => (
                        <CommandItem
                          key={doctor.id_medico}
                          value={`${doctor.apellido} ${doctor.nombre}`}
                          onSelect={() => {
                            setFormData({ ...formData, id_medico: doctor.id_medico.toString() });
                            setOpenDoctor(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              formData.id_medico === doctor.id_medico.toString() ? "opacity-100" : "opacity-0"
                            )}
                          />
                          <div className="flex flex-col">
                            <span className="font-medium">
                              Dr. {doctor.apellido}, {doctor.nombre}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {doctor.especialidades || ''}
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {errors.id_medico && <p className="text-xs text-destructive">{errors.id_medico}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fecha" className={errors.fecha ? "text-destructive" : ""}>Fecha *</Label>
              <Popover open={openDate} onOpenChange={setOpenDate}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.fecha && "text-muted-foreground",
                      errors.fecha && "border-destructive"
                    )}
                    disabled={!formData.id_medico || loadingHorarios}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.fecha ? (
                      format(formData.fecha, "PPP", { locale: es })
                    ) : formData.id_medico ? (
                      "Seleccionar fecha..."
                    ) : (
                      "Primero seleccione un médico"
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
              {formData.id_medico && !loadingHorarios && horarios.length === 0 && (
                <p className="text-xs text-amber-600">El médico no tiene horarios configurados</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="hora" className={errors.hora ? "text-destructive" : ""}>Hora *</Label>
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
          <div className="space-y-2">
            <Label htmlFor="observaciones">Observaciones</Label>
            <Textarea
              id="observaciones"
              placeholder="Motivo de consulta u observaciones adicionales..."
              value={formData.observaciones}
              onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={createTurnoMutation.isPending}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={createTurnoMutation.isPending || updateTurnoMutation.isPending || !isEditable}>
            {(createTurnoMutation.isPending || updateTurnoMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {editMode ? 'Actualizar Turno' : 'Crear Turno'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
