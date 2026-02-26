import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAppointments } from '@/hooks/useAppointments';
import { usePatients } from '@/hooks/usePatients';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Calendar,
  FileText,
  Activity,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { format } from 'date-fns';
import type { TodayAppointment } from '@/types/database';

export function Dashboard() {
  const { profile } = useAuth();
  const clinicId = profile?.clinic_id || '';
  
  const { patients, loading: patientsLoading } = usePatients(clinicId);
  const { appointments, loading: appointmentsLoading } = useAppointments(clinicId);
  
  const [todayAppointments, setTodayAppointments] = useState<TodayAppointment[]>([]);
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
  });

  useEffect(() => {
    if (clinicId) {
      fetchTodayAppointments();
    }
  }, [clinicId]);

  useEffect(() => {
    setStats({
      totalPatients: patients.length,
      todayAppointments: todayAppointments.length,
      pendingAppointments: appointments.filter(a => a.status === 'scheduled').length,
      completedAppointments: appointments.filter(a => a.status === 'completed').length,
    });
  }, [patients, appointments, todayAppointments]);

  const fetchTodayAppointments = async () => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://qwstbsdmjuuohuksllxh.supabase.co';
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF3c3Ric2RtanV1b2h1a3NsbHhoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMTQ4NzgsImV4cCI6MjA4NzY5MDg3OH0.sayy7R7fGYLZlDJIrwTZalDjWDICAFowJUj64tsV87c';
      
      const response = await fetch(
        `${supabaseUrl}/rest/v1/rpc/get_today_appointments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({
            p_clinic_id: clinicId,
            p_date: new Date().toISOString().split('T')[0],
          }),
        }
      );
      
      const data = await response.json();
      if (Array.isArray(data)) {
        setTodayAppointments(data);
      }
    } catch (err) {
      console.error('Error fetching today appointments:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'no_show': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'scheduled': return 'Programada';
      case 'completed': return 'Completada';
      case 'cancelled': return 'Cancelada';
      case 'no_show': return 'No asistió';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          ¡Bienvenido, Dr. {profile?.full_name?.split(' ')[0]}!
        </h1>
        <p className="text-gray-500">
          Aquí está el resumen de tu clínica hoy
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Pacientes</p>
                <p className="text-3xl font-bold text-gray-900">
                  {patientsLoading ? '-' : stats.totalPatients}
                </p>
              </div>
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Citas Hoy</p>
                <p className="text-3xl font-bold text-gray-900">
                  {appointmentsLoading ? '-' : stats.todayAppointments}
                </p>
              </div>
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Citas Pendientes</p>
                <p className="text-3xl font-bold text-gray-900">
                  {appointmentsLoading ? '-' : stats.pendingAppointments}
                </p>
              </div>
              <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Activity className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Completadas</p>
                <p className="text-3xl font-bold text-gray-900">
                  {appointmentsLoading ? '-' : stats.completedAppointments}
                </p>
              </div>
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Appointments & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Appointments */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Citas de Hoy</CardTitle>
            <a href="/appointments">
              <Button variant="ghost" size="sm">
                Ver todas <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </a>
          </CardHeader>
          <CardContent>
            {todayAppointments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No hay citas programadas para hoy</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppointments.slice(0, 5).map((appointment) => (
                  <div
                    key={appointment.appointment_id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[60px]">
                        <p className="text-sm font-semibold text-gray-900">
                          {format(new Date(appointment.scheduled_at), 'HH:mm')}
                        </p>
                        <p className="text-xs text-gray-500">
                          {appointment.duration_minutes} min
                        </p>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {appointment.patient_name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Dr. {appointment.doctor_name}
                        </p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(appointment.status)}>
                      {getStatusLabel(appointment.status)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <a href="/patients">
              <Button className="w-full justify-start" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Paciente
              </Button>
            </a>
            <a href="/appointments">
              <Button className="w-full justify-start" variant="outline">
                <Calendar className="mr-2 h-4 w-4" />
                Nueva Cita
              </Button>
            </a>
            <a href="/records">
              <Button className="w-full justify-start" variant="outline">
                <FileText className="mr-2 h-4 w-4" />
                Nuevo Historial
              </Button>
            </a>
            <a href="/prescriptions">
              <Button className="w-full justify-start" variant="outline">
                <Activity className="mr-2 h-4 w-4" />
                Nueva Receta
              </Button>
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
