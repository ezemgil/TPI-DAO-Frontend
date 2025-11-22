import { useProvincias } from '@/hooks/queries/useProvincias';
import { useLocalidades } from '@/hooks/queries/useLocalidades';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

/**
 * Componente de prueba para verificar la conexión con el backend
 * Este componente se puede agregar temporalmente al Dashboard o cualquier página
 */
export const ApiTestComponent = () => {
  const { data: provincias, isLoading: loadingProvincias, error: errorProvincias } = useProvincias();
  const { data: localidades, isLoading: loadingLocalidades, error: errorLocalidades } = useLocalidades();

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🔧 Test de Conexión API
        </CardTitle>
        <CardDescription>
          Verificando conexión con el backend...
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Test Provincias */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {loadingProvincias && <Loader2 className="w-4 h-4 animate-spin" />}
            {!loadingProvincias && !errorProvincias && <CheckCircle2 className="w-4 h-4 text-green-600" />}
            {errorProvincias && <XCircle className="w-4 h-4 text-red-600" />}
            <span className="font-medium">GET /api/v1/provincias/</span>
          </div>
          
          {loadingProvincias && (
            <div className="space-y-2 ml-6">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          )}
          
          {errorProvincias && (
            <Alert variant="destructive" className="ml-6">
              <AlertDescription>
                ❌ Error: {errorProvincias.message}
              </AlertDescription>
            </Alert>
          )}
          
          {provincias && (
            <Alert className="ml-6 border-green-200 bg-green-50">
              <AlertDescription className="text-green-900">
                ✅ {provincias.length} provincias cargadas correctamente
                <div className="mt-2 text-xs">
                  Ejemplos: {provincias.slice(0, 3).map(p => p.nombre).join(', ')}...
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Test Localidades */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {loadingLocalidades && <Loader2 className="w-4 h-4 animate-spin" />}
            {!loadingLocalidades && !errorLocalidades && <CheckCircle2 className="w-4 h-4 text-green-600" />}
            {errorLocalidades && <XCircle className="w-4 h-4 text-red-600" />}
            <span className="font-medium">GET /api/v1/localidades/</span>
          </div>
          
          {loadingLocalidades && (
            <div className="space-y-2 ml-6">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          )}
          
          {errorLocalidades && (
            <Alert variant="destructive" className="ml-6">
              <AlertDescription>
                ❌ Error: {errorLocalidades.message}
              </AlertDescription>
            </Alert>
          )}
          
          {localidades && (
            <Alert className="ml-6 border-green-200 bg-green-50">
              <AlertDescription className="text-green-900">
                ✅ {localidades.length} localidades cargadas correctamente
                <div className="mt-2 text-xs">
                  Ejemplos: {localidades.slice(0, 3).map(l => l.nombre).join(', ')}...
                </div>
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* Estado General */}
        <div className="pt-4 border-t">
          {!loadingProvincias && !loadingLocalidades && !errorProvincias && !errorLocalidades && (
            <Alert className="border-green-200 bg-green-50">
              <AlertDescription className="text-green-900 font-medium">
                🎉 ¡Conexión con el backend exitosa! Todo funcionando correctamente.
              </AlertDescription>
            </Alert>
          )}
          
          {(errorProvincias || errorLocalidades) && (
            <Alert variant="destructive">
              <AlertDescription>
                ⚠️ Verifica que el backend esté corriendo en http://localhost:5000
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
