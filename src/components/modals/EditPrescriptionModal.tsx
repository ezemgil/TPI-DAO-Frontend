import { useState, useEffect } from "react";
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
import { useUpdateReceta } from "@/hooks/mutations/useRecetaMutations";
import { Loader2, Edit } from "lucide-react";

interface EditPrescriptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  receta: Receta | null;
  onSuccess?: () => void;
}

export function EditPrescriptionModal({ open, onOpenChange, receta, onSuccess }: EditPrescriptionModalProps) {
  const [formData, setFormData] = useState({
    detalle: ""
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Mutations
  const updateRecetaMutation = useUpdateReceta();

  // Reset form when modal opens/closes or receta changes
  useEffect(() => {
    if (open && receta) {
      setFormData({
        detalle: receta.detalle || ""
      });
      setErrors({});
    }
  }, [open, receta]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.detalle.trim()) {
      newErrors.detalle = "El detalle de la prescripción es requerido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm() || !receta) {
      return;
    }

    const updateData = {
      detalle: formData.detalle.trim()
    };

    updateRecetaMutation.mutate({
      id: receta.id_receta,
      data: updateData
    }, {
      onSuccess: () => {
        onOpenChange(false);
        if (onSuccess) {
          onSuccess();
        }
      }
    });
  };

  if (!receta) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5" />
            Editar Receta
          </DialogTitle>
          <DialogDescription>
            Modifique el detalle de la prescripción médica.
          </DialogDescription>
        </DialogHeader>

        {/* Receta Info (Read-only) */}
        <div className="bg-muted/50 rounded-lg p-4 border mb-4">
          <h4 className="font-medium text-sm mb-3">Información de la Receta</h4>
          <div className="grid grid-cols-1 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">ID: </span>
              <span className="font-medium">#{receta.id_receta}</span>
            </div>
            {receta.paciente && (
              <div>
                <span className="text-muted-foreground">Paciente: </span>
                <span className="font-medium">
                  {receta.paciente.apellido}, {receta.paciente.nombre}
                </span>
              </div>
            )}
            {receta.medico && (
              <div>
                <span className="text-muted-foreground">Médico: </span>
                <span className="font-medium">
                  Dr. {receta.medico.apellido}, {receta.medico.nombre}
                </span>
              </div>
            )}
            {receta.turno && (
              <div>
                <span className="text-muted-foreground">Fecha: </span>
                <span className="font-medium">{receta.turno.fecha} - {receta.turno.hora}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="detalle" className={errors.detalle ? "text-destructive" : ""}>Detalle de Prescripción *</Label>
            <Textarea
              id="detalle"
              placeholder="Ingrese el detalle completo de la prescripción médica..."
              value={formData.detalle}
              onChange={(e) => setFormData({ ...formData, detalle: e.target.value })}
              rows={8}
              className={errors.detalle ? "border-destructive" : ""}
              disabled={updateRecetaMutation.isPending}
            />
            {errors.detalle ? (
              <p className="text-xs text-destructive">{errors.detalle}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Modifique los medicamentos, dosis, indicaciones y cualquier información relevante
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={updateRecetaMutation.isPending}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={updateRecetaMutation.isPending}
          >
            {updateRecetaMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Actualizando...
              </>
            ) : (
              "Actualizar Receta"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}