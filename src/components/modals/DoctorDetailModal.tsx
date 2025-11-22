import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Stethoscope, Phone, Mail, MapPin, Calendar, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface DoctorDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor: {
    id: number;
    nombre: string;
    apellido: string;
    matricula: string;
    telefono?: string;
    email?: string;
    img_url?: string;
    especialidades: string[];
    direccion?: {
      localidad: string;
      provincia: string;
    };
    horarios: {
      dia_semana: string;
      hora_desde: string;
      hora_hasta: string;
    }[];
  };
}

const diasOrden = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

export function DoctorDetailModal({ open, onOpenChange, doctor }: DoctorDetailModalProps) {
  console.log("DoctorDetailModal render:", { open, doctor });
  
  // Ordenar horarios por día de la semana
  const horariosOrdenados = [...doctor.horarios].sort(
    (a, b) => diasOrden.indexOf(a.dia_semana) - diasOrden.indexOf(b.dia_semana)
  );

  // Agrupar horarios por día
  const horariosPorDia = horariosOrdenados.reduce((acc, horario) => {
    if (!acc[horario.dia_semana]) {
      acc[horario.dia_semana] = [];
    }
    acc[horario.dia_semana].push(horario);
    return acc;
  }, {} as Record<string, typeof doctor.horarios>);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5" />
            Información del Médico
          </DialogTitle>
          <DialogDescription>Datos profesionales y horarios de atención</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-4">
          <div className="space-y-6">
            {/* Foto y Datos Básicos */}
            <div className="flex items-start gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={doctor.img_url} alt={`${doctor.nombre} ${doctor.apellido}`} />
                <AvatarFallback className="bg-primary/10 text-lg">
                  <User className="w-10 h-10 text-muted-foreground" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div>
                  <h3 className="text-xl font-semibold">
                    Dr. {doctor.apellido}, {doctor.nombre}
                  </h3>
                  <p className="text-sm text-muted-foreground">{doctor.matricula}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {doctor.especialidades.map((esp, index) => (
                    <Badge key={index} variant="secondary">
                      {esp}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <Separator />

            {/* Contacto */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Contacto</h3>
              <div className="space-y-3">
                {doctor.telefono && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Phone className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Teléfono</p>
                      <p className="text-sm font-medium">{doctor.telefono}</p>
                    </div>
                  </div>
                )}
                {doctor.email && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium">{doctor.email}</p>
                    </div>
                  </div>
                )}
                {doctor.direccion && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Ubicación</p>
                      <p className="text-sm font-medium">
                        {doctor.direccion.localidad}, {doctor.direccion.provincia}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Calendario Semanal de Horarios */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Horarios de Atención
              </h3>
              <div className="space-y-2">
                {diasOrden.map((dia) => {
                  const horariosDia = horariosPorDia[dia];
                  const tieneHorario = horariosDia && horariosDia.length > 0;

                  return (
                    <div
                      key={dia}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-lg border",
                        tieneHorario ? "bg-background" : "bg-muted/30"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "w-2 h-2 rounded-full",
                            tieneHorario ? "bg-primary" : "bg-muted-foreground/30"
                          )}
                        />
                        <span
                          className={cn(
                            "font-medium text-sm min-w-[100px]",
                            !tieneHorario && "text-muted-foreground"
                          )}
                        >
                          {dia}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-end">
                        {tieneHorario ? (
                          horariosDia.map((horario, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-md"
                            >
                              <Clock className="w-3.5 h-3.5 text-primary" />
                              <span className="text-xs font-medium">
                                {horario.hora_desde} - {horario.hora_hasta}
                              </span>
                            </div>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground italic">No atiende</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
