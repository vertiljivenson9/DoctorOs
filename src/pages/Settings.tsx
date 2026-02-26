import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Building2,
  CreditCard,
  Users,
  Save,
  Globe,
  Phone,
  MapPin,
} from 'lucide-react';

export function Settings() {
  const { profile, isAdmin } = useAuth();
  
  const [clinicData, setClinicData] = useState({
    name: 'Mi Clínica',
    address: '',
    phone: '',
    timezone: 'America/Mexico_City',
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveClinic = async () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1000);
  };

  const getSubscriptionStatus = (status: string) => {
    switch (status) {
      case 'trial':
        return <Badge variant="secondary">Prueba</Badge>;
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Activo</Badge>;
      case 'past_due':
        return <Badge variant="destructive">Pago pendiente</Badge>;
      case 'cancelled':
        return <Badge variant="outline">Cancelado</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const timezones = [
    { value: 'America/Mexico_City', label: 'Ciudad de México (CST)' },
    { value: 'America/Bogota', label: 'Bogotá (COT)' },
    { value: 'America/Lima', label: 'Lima (PET)' },
    { value: 'America/Santiago', label: 'Santiago (CLT)' },
    { value: 'America/Buenos_Aires', label: 'Buenos Aires (ART)' },
    { value: 'America/Madrid', label: 'Madrid (CET)' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="text-gray-500">Administra la configuración de tu clínica</p>
      </div>

      <Tabs defaultValue="clinic" className="space-y-6">
        <TabsList>
          <TabsTrigger value="clinic">
            <Building2 className="mr-2 h-4 w-4" />
            Clínica
          </TabsTrigger>
          <TabsTrigger value="subscription">
            <CreditCard className="mr-2 h-4 w-4" />
            Suscripción
          </TabsTrigger>
          <TabsTrigger value="staff">
            <Users className="mr-2 h-4 w-4" />
            Personal
          </TabsTrigger>
        </TabsList>

        <TabsContent value="clinic">
          <Card>
            <CardHeader>
              <CardTitle>Información de la Clínica</CardTitle>
              <CardDescription>
                Configura los datos básicos de tu clínica
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="clinic_name">Nombre de la clínica</Label>
                <Input
                  id="clinic_name"
                  value={clinicData.name}
                  onChange={(e) => setClinicData({ ...clinicData, name: e.target.value })}
                  disabled={!isAdmin}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="clinic_address">Dirección</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="clinic_address"
                    value={clinicData.address}
                    onChange={(e) => setClinicData({ ...clinicData, address: e.target.value })}
                    className="pl-10"
                    placeholder="Dirección completa de la clínica"
                    disabled={!isAdmin}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="clinic_phone">Teléfono</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="clinic_phone"
                    value={clinicData.phone}
                    onChange={(e) => setClinicData({ ...clinicData, phone: e.target.value })}
                    className="pl-10"
                    placeholder="Teléfono de contacto"
                    disabled={!isAdmin}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timezone">Zona horaria</Label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <select
                    id="timezone"
                    value={clinicData.timezone}
                    onChange={(e) => setClinicData({ ...clinicData, timezone: e.target.value })}
                    className="w-full h-10 pl-10 pr-4 rounded-md border border-input bg-background text-sm"
                    disabled={!isAdmin}
                  >
                    {timezones.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isAdmin && (
                <Button 
                  onClick={handleSaveClinic} 
                  disabled={isSaving}
                  className="mt-4"
                >
                  {isSaving ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin border-2 border-white border-t-transparent rounded-full" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Guardar Cambios
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscription">
          <Card>
            <CardHeader>
              <CardTitle>Estado de la Suscripción</CardTitle>
              <CardDescription>
                Información sobre tu plan y facturación
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">Estado actual</p>
                  <div className="mt-1">{getSubscriptionStatus('trial')}</div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Plan</p>
                  <p className="font-medium">Prueba gratuita</p>
                </div>
              </div>

              <div className="p-4 border rounded-lg">
                <h4 className="font-medium mb-2">Características incluidas:</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-green-600" />
                    Pacientes ilimitados
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-green-600" />
                    Citas ilimitadas
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-green-600" />
                    Historiales médicos
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-green-600" />
                    Prescripciones
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckIcon className="h-4 w-4 text-green-600" />
                    Almacenamiento de archivos
                  </li>
                </ul>
              </div>

              <div className="flex gap-4">
                <Button variant="outline">Ver planes</Button>
                <Button variant="outline">Historial de facturas</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <CardTitle>Personal de la Clínica</CardTitle>
              <CardDescription>
                Administra los usuarios que tienen acceso a la clínica
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isAdmin ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium">
                          {profile?.full_name?.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{profile?.full_name}</p>
                        <p className="text-sm text-gray-500">{profile?.email}</p>
                      </div>
                    </div>
                    <Badge>Administrador</Badge>
                  </div>

                  <Button>
                    <Users className="mr-2 h-4 w-4" />
                    Invitar usuario
                  </Button>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <Building2 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p>Solo los administradores pueden gestionar el personal</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}
