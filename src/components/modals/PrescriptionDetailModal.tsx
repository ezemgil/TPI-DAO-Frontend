import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { FileText, Calendar, User, Stethoscope, Pill, ClipboardList, FileDown } from "lucide-react";

interface PrescriptionDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prescription: {
    id: number;
    fecha: string;
    paciente: {
      nombre: string;
      apellido: string;
      nro_documento: string;
    };
    medico: {
      nombre: string;
      apellido: string;
      matricula: string;
      especialidad: string;
    };
    diagnostico: string;
    medicamentos: string;
    indicaciones?: string;
    observaciones?: string;
  };
}

export function PrescriptionDetailModal({
  open,
  onOpenChange,
  prescription,
}: PrescriptionDetailModalProps) {
  console.log("PrescriptionDetailModal render:", { open, prescription });
  
  const handlePrint = () => {
    // Aquí iría la lógica para imprimir o generar PDF
    console.log("Imprimir receta", prescription.id);
    window.print();
  };

  const medicamentosList = prescription.medicamentos.split("\n").filter((m) => m.trim());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Receta Médica #{prescription.id}
          </DialogTitle>
          <DialogDescription>Detalle completo de la prescripción médica</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[65vh] pr-4">
          <div className="space-y-6">
            {/* Encabezado de Receta */}
            <div className="border-2 border-primary/20 rounded-lg p-4 bg-primary/5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold">RECETA MÉDICA</h3>
                  <p className="text-xs text-muted-foreground">Nº {prescription.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Fecha de Emisión</p>
                  <p className="text-sm font-medium">
                    {new Date(prescription.fecha).toLocaleDateString("es-AR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Datos del Médico */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Stethoscope className="w-4 h-4" />
                <span>Médico Prescriptor</span>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">Nombre</p>
                  <p className="font-medium">
                    Dr. {prescription.medico.apellido}, {prescription.medico.nombre}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Matrícula</p>
                    <p className="text-sm">{prescription.medico.matricula}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Especialidad</p>
                    <p className="text-sm">{prescription.medico.especialidad}</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Datos del Paciente */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <User className="w-4 h-4" />
                <span>Paciente</span>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div>
                  <p className="text-xs text-muted-foreground">Nombre</p>
                  <p className="font-medium">
                    {prescription.paciente.apellido}, {prescription.paciente.nombre}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Documento</p>
                  <p className="text-sm">DNI {prescription.paciente.nro_documento}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Diagnóstico */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ClipboardList className="w-4 h-4" />
                <span>Diagnóstico</span>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm">{prescription.diagnostico}</p>
              </div>
            </div>

            <Separator />

            {/* Medicamentos Prescriptos */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Pill className="w-4 h-4" />
                <span>Medicamentos Prescriptos</span>
              </div>
              <div className="space-y-2">
                {medicamentosList.map((medicamento, index) => (
                  <div key={index} className="border-l-2 border-primary pl-4 py-2">
                    <p className="text-sm font-mono">{medicamento}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Indicaciones Generales */}
            {prescription.indicaciones && (
              <>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <FileText className="w-4 h-4" />
                    <span>Indicaciones Generales</span>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm whitespace-pre-wrap">{prescription.indicaciones}</p>
                  </div>
                </div>
              </>
            )}

            {/* Observaciones */}
            {prescription.observaciones && (
              <>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <FileText className="w-4 h-4" />
                    <span>Observaciones</span>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {prescription.observaciones}
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Firma Digital */}
            <div className="border-t-2 pt-4 mt-6">
              <div className="flex justify-end">
                <div className="text-center space-y-1">
                  <div className="border-t-2 border-foreground w-48 mx-auto" />
                  <p className="text-xs font-medium">
                    Dr. {prescription.medico.apellido}, {prescription.medico.nombre}
                  </p>
                  <p className="text-xs text-muted-foreground">{prescription.medico.matricula}</p>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Acciones */}
        <div className="flex gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cerrar
          </Button>
          <Button onClick={handlePrint} className="flex-1 gap-2">
            <FileDown className="w-4 h-4" />
            Descargar / Imprimir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
