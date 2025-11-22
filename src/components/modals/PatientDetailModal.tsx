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
import { User, Phone, Mail, MapPin, FileText, Calendar } from "lucide-react";

interface PatientDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: {
    id: number;
    nombre: string;
    apellido: string;
    tipo_documento: string;
    nro_documento: string;
    telefono?: string;
    email?: string;
    direccion?: {
      calle: string;
      numero: string;
      localidad: string;
      provincia: string;
    };
    fecha_nacimiento?: string;
    obra_social?: string;
  };
  clinicalHistory?: {
    id: number;
    fecha: string;
    medico: string;
    especialidad: string;
    diagnostico: string;
    tratamiento?: string;
  }[];
}

export function PatientDetailModal({ open, onOpenChange, patient, clinicalHistory = [] }: PatientDetailModalProps) {
  const edad = patient.fecha_nacimiento
    ? new Date().getFullYear() - new Date(patient.fecha_nacimiento).getFullYear()
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Información del Paciente
          </DialogTitle>
          <DialogDescription>
            Datos personales e historia clínica completa
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-4">
          <div className="space-y-6">
            {/* Datos Personales */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Datos Personales</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Nombre Completo</p>
                  <p className="font-medium">
                    {patient.apellido}, {patient.nombre}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Documento</p>
                  <p className="font-medium">
                    {patient.tipo_documento} {patient.nro_documento}
                  </p>
                </div>
                {patient.fecha_nacimiento && (
                  <>
                    <div>
                      <p className="text-xs text-muted-foreground">Fecha de Nacimiento</p>
                      <p className="font-medium">
                        {new Date(patient.fecha_nacimiento).toLocaleDateString("es-AR")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Edad</p>
                      <p className="font-medium">{edad} años</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <Separator />

            {/* Contacto */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground">Contacto</h3>
              <div className="space-y-3">
                {patient.telefono && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Phone className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Teléfono</p>
                      <p className="text-sm font-medium">{patient.telefono}</p>
                    </div>
                  </div>
                )}
                {patient.email && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium">{patient.email}</p>
                    </div>
                  </div>
                )}
                {patient.direccion && (
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Dirección</p>
                      <p className="text-sm font-medium">
                        {patient.direccion.calle} {patient.direccion.numero}, {patient.direccion.localidad},{" "}
                        {patient.direccion.provincia}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {patient.obra_social && (
              <>
                <Separator />
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-foreground">Cobertura Médica</h3>
                  <Badge variant="secondary" className="text-sm">
                    {patient.obra_social}
                  </Badge>
                </div>
              </>
            )}

            <Separator />

            {/* Historia Clínica */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Historia Clínica
              </h3>
              {clinicalHistory.length > 0 ? (
                <div className="space-y-3">
                  {clinicalHistory.map((record) => (
                    <div key={record.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium">
                            {new Date(record.fecha).toLocaleDateString("es-AR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {record.especialidad}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Médico tratante</p>
                        <p className="text-sm">{record.medico}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Diagnóstico</p>
                        <p className="text-sm">{record.diagnostico}</p>
                      </div>
                      {record.tratamiento && (
                        <div>
                          <p className="text-xs text-muted-foreground">Tratamiento</p>
                          <p className="text-sm text-muted-foreground">{record.tratamiento}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No hay registros en la historia clínica</p>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
