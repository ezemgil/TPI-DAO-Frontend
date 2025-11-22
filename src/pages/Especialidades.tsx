import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Loader2, X, Pencil, Trash2, Stethoscope } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useDebounce } from "@/hooks/use-debounce";
import { useEspecialidades } from "@/hooks/queries/useEspecialidades";
import { useCreateEspecialidad, useUpdateEspecialidad, useDeleteEspecialidad } from "@/hooks/mutations/useEspecialidadMutations";
import { Especialidad } from "@/api/types";

export default function Especialidades() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedEspecialidad, setSelectedEspecialidad] = useState<Especialidad | null>(null);
  const [formData, setFormData] = useState({ nombre: "" });

  // Fetch data
  const { data: especialidadesData, isLoading, error } = useEspecialidades();
  const especialidades = especialidadesData?.items || [];

  // Mutations
  const createMutation = useCreateEspecialidad();
  const updateMutation = useUpdateEspecialidad();
  const deleteMutation = useDeleteEspecialidad();

  const filteredEspecialidades = useMemo(() => {
    return especialidades.filter(
      (especialidad) =>
        especialidad.nombre.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [especialidades, debouncedSearchTerm]);

  const handleCreate = () => {
    setFormData({ nombre: "" });
    setIsCreateModalOpen(true);
  };

  const handleEdit = (especialidad: Especialidad) => {
    setSelectedEspecialidad(especialidad);
    setFormData({ nombre: especialidad.nombre });
    setIsEditModalOpen(true);
  };

  const handleDelete = (especialidad: Especialidad) => {
    setSelectedEspecialidad(especialidad);
    setIsDeleteModalOpen(true);
  };

  const submitCreate = async () => {
    if (!formData.nombre.trim()) return;
    try {
      await createMutation.mutateAsync(formData);
      setIsCreateModalOpen(false);
      setFormData({ nombre: "" });
    } catch (error) {
      // Error handled by mutation
    }
  };

  const submitUpdate = async () => {
    if (!selectedEspecialidad || !formData.nombre.trim()) return;
    try {
      await updateMutation.mutateAsync({
        id: selectedEspecialidad.id_especialidad,
        data: formData,
      });
      setIsEditModalOpen(false);
      setSelectedEspecialidad(null);
      setFormData({ nombre: "" });
    } catch (error) {
      // Error handled by mutation
    }
  };

  const confirmDelete = async () => {
    if (!selectedEspecialidad) return;
    try {
      await deleteMutation.mutateAsync(selectedEspecialidad.id_especialidad);
      setIsDeleteModalOpen(false);
      setSelectedEspecialidad(null);
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-pink-50/20 dark:to-pink-950/10">
      <div className="container mx-auto p-6 space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Especialidades</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Gestión de especialidades médicas
              </p>
            </div>
            <Button size="sm" className="gap-2" onClick={handleCreate}>
              <Plus className="w-4 h-4" />
              Nueva Especialidad
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Buscar especialidades..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10"
              disabled={isLoading}
            />
            {searchTerm && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                onClick={() => setSearchTerm("")}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Content */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Cargando especialidades...</p>
            </div>
          </div>
        )}

        {error && (
          <Card className="border-dashed border-destructive/50">
            <CardContent className="py-12">
              <div className="text-center">
                <p className="text-sm text-destructive font-medium">Error al cargar especialidades</p>
                <p className="text-xs text-muted-foreground mt-1">{error.message}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredEspecialidades.map((especialidad) => (
              <Card key={especialidad.id_especialidad} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Stethoscope className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handleEdit(especialidad)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handleDelete(especialidad)}
                        style={{ color: '#FF005E' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{especialidad.nombre}</h3>
                    <p className="text-sm text-muted-foreground">
                      ID: {especialidad.id_especialidad}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredEspecialidades.length === 0 && (
              <div className="col-span-full">
                <Card className="border-dashed">
                  <CardContent className="py-16">
                    <div className="text-center text-muted-foreground">
                      <div className="mx-auto w-16 h-16 mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                        <Stethoscope className="w-8 h-8 text-primary" />
                      </div>
                      <p className="text-lg font-medium mb-2">
                        {especialidades.length === 0
                          ? "No hay especialidades registradas"
                          : "No se encontraron especialidades"}
                      </p>
                      <p className="text-sm max-w-md mx-auto">
                        {especialidades.length === 0
                          ? "Comienza creando tu primera especialidad médica"
                          : "Intenta ajustar los filtros de búsqueda"}
                      </p>
                      {searchTerm && (
                        <Button
                          variant="outline"
                          className="mt-4"
                          onClick={() => setSearchTerm("")}
                        >
                          Limpiar búsqueda
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}

        {/* Create Modal */}
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Crear Especialidad</DialogTitle>
              <DialogDescription>
                Agrega una nueva especialidad médica al sistema.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre de la Especialidad</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ nombre: e.target.value })}
                  placeholder="Ej: Cardiología"
                  onKeyDown={(e) => e.key === 'Enter' && submitCreate()}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
                disabled={createMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={submitCreate}
                disabled={createMutation.isPending || !formData.nombre.trim()}
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creando...
                  </>
                ) : (
                  'Crear Especialidad'
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Edit Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Especialidad</DialogTitle>
              <DialogDescription>
                Modifica el nombre de la especialidad médica.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-nombre">Nombre de la Especialidad</Label>
                <Input
                  id="edit-nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ nombre: e.target.value })}
                  placeholder="Ej: Cardiología"
                  onKeyDown={(e) => e.key === 'Enter' && submitUpdate()}
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
                disabled={updateMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={submitUpdate}
                disabled={updateMutation.isPending || !formData.nombre.trim()}
              >
                {updateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Actualizando...
                  </>
                ) : (
                  'Actualizar Especialidad'
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Modal */}
        <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Confirmar eliminación</DialogTitle>
              <DialogDescription>
                ¿Estás seguro de que deseas eliminar la especialidad{' '}
                <span className="font-semibold">
                  {selectedEspecialidad?.nombre}
                </span>
                ? Esta acción no se puede deshacer.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-3 mt-4">
              <Button
                variant="outline"
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={deleteMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={confirmDelete}
                disabled={deleteMutation.isPending}
                style={{ background: '#FF005E', color: 'white' }}
              >
                {deleteMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Eliminando...
                  </>
                ) : (
                  'Eliminar Especialidad'
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}