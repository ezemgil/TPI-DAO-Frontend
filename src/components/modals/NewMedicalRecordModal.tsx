import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { historiasClinicasApi } from "@/api/endpoints/historiaClinica";
import { CreateHistoriaClinicaDTO, UpdateHistoriaClinicaDTO } from "@/api/types/historiaClinica";
import { toast } from "sonner";
import { historiaClinicaKeys } from "@/hooks/queries/useHistoriasClinicas";

interface NewMedicalRecordModalProps {
  open: boolean;
  onClose: () => void;
  idPaciente: number;
  nombrePaciente?: string;
  editMode?: boolean;
  recordData?: any;
}

export default function NewMedicalRecordModal({
  open,
  onClose,
  idPaciente,
  nombrePaciente,
  editMode = false,
  recordData,
}: NewMedicalRecordModalProps) {
  const [fecha, setFecha] = useState<Date>();
  const [observaciones, setObservaciones] = useState("");
  const queryClient = useQueryClient();

  // Reset form cuando se abre el modal
  useEffect(() => {
    if (open) {
      if (editMode && recordData) {
        // Cargar datos para edición
        setFecha(new Date(recordData.fecha + 'T00:00:00'));
        setObservaciones(recordData.observaciones);
      } else {
        // Reset para creación
        setFecha(new Date());
        setObservaciones("");
      }
    }
  }, [open, editMode, recordData]);

  const createMutation = useMutation({
    mutationFn: (data: CreateHistoriaClinicaDTO) => 
      historiasClinicasApi.create(data),
    onSuccess: () => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.list({ id_paciente: idPaciente }),
      });
      
      toast.success("Historia clínica registrada", {
        description: "El registro médico se ha guardado correctamente",
      });
      onClose();
    },
    onError: (error: any) => {
      toast.error("Error al guardar", {
        description: error.message || "No se pudo guardar el registro médico",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateHistoriaClinicaDTO }) => 
      historiasClinicasApi.update(id, data),
    onSuccess: () => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: historiaClinicaKeys.list({ id_paciente: idPaciente }),
      });
      
      toast.success("Historia clínica actualizada", {
        description: "El registro médico se ha actualizado correctamente",
      });
      onClose();
    },
    onError: (error: any) => {
      toast.error("Error al actualizar", {
        description: error.message || "No se pudo actualizar el registro médico",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!fecha) {
      toast.error("Fecha requerida", {
        description: "Debe seleccionar una fecha para el registro",
      });
      return;
    }

    if (!observaciones.trim()) {
      toast.error("Observaciones requeridas", {
        description: "Debe ingresar las observaciones médicas",
      });
      return;
    }

    if (editMode && recordData) {
      // Actualizar registro existente
      const data: UpdateHistoriaClinicaDTO = {
        fecha: format(fecha, "yyyy-MM-dd"),
        observaciones: observaciones.trim(),
      };

      updateMutation.mutate({ id: recordData.id_historia_clinica, data });
    } else {
      // Crear nuevo registro
      const data: CreateHistoriaClinicaDTO = {
        id_paciente: idPaciente,
        fecha: format(fecha, "yyyy-MM-dd"),
        observaciones: observaciones.trim(),
      };

      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {editMode ? "Editar Registro Médico" : "Nueva Entrada - Historia Clínica"}
          </DialogTitle>
          {nombrePaciente && (
            <p className="text-sm text-muted-foreground">
              Paciente: {nombrePaciente}
            </p>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {/* Fecha */}
            <div className="space-y-2">
              <Label htmlFor="fecha">Fecha de la Consulta *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="fecha"
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !fecha && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {fecha ? (
                      format(fecha, "PPP", { locale: es })
                    ) : (
                      <span>Seleccionar fecha</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={fecha}
                    onSelect={setFecha}
                    locale={es}
                    disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Observaciones */}
            <div className="space-y-2">
              <Label htmlFor="observaciones">Observaciones Médicas *</Label>
              <Textarea
                id="observaciones"
                placeholder="Ingrese los detalles de la consulta: diagnóstico, síntomas, tratamiento indicado, antecedentes relevantes, etc."
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={8}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                {observaciones.length} caracteres
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editMode ? "Actualizar Registro" : "Guardar Registro"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
