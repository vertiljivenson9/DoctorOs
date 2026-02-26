import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAppointments } from '@/hooks/useAppointments';
import { usePatients } from '@/hooks/usePatients';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Calendar,
  Plus,
  User,
  Video,
  MapPin,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export function Appointments() {
  const { profile } = useAuth();
  const clinicId = profile?.clinic_id || '';
  
  const { appointments, loading, createAppointment, cancelAppointment, completeAppointment } = useAppointments(clinicId);
  const { patients } = usePatients(clinicId);
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: profile?.id || '',
    scheduled_at: '',
    duration_minutes: 30,
    type: 'in_person' as 'in_person' | 'telemedicine',
    notes: '',
    meeting_link: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await createAppointment({
      ...formData,
      clinic_id: clinicId,
      status: 'scheduled',
      created_by: profile?.id || null,
      cancellation_reason: null,
    });
    
    if (result.success) {
      setIsCreateDialogOpen(false);
      setFormData({
        patient_id: '',
        doctor_id: profile?.id || '',
        scheduled_at: '',
        duration_minutes: 30,
        type: 'in_person',
        notes: '',
        meeting_link: '',
      });
    }
  };

  const handleCancel = async () => {
    if (!selectedAppointment) return;
    
    const result = await cancelAppointment(selectedAppointment.id, cancellationReason);
    if (result.success) {
      setIsCancelDialogOpen(false);
      setSelectedAppointment(null);
      setCancellationReason('');
    }
  };

  const handleComplete = async (appointmentId: string) => {
    await completeAppointment(appointmentId);
  };

  const openCancelDialog = (appointment: any) => {
    setSelectedAppointment(appointment);
    setIsCancelDialogOpen(true);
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

  const getTypeIcon = (type: string) => {
    return type === 'telemedicine' ? (
      <Video className="h-4 w-4" />
    ) : (
      <MapPin className="h-4 w-4" />
    );
  };

  const getTypeLabel = (type: string) => {
    return type === 'telemedicine' ? 'Telemedicina' : 'Presencial';
  };

  // Group appointments by date
  const groupedAppointments = appointments.reduce((acc: any, appointment) => {
    const date = format(parseISO(appointment.scheduled_at), 'yyyy-MM-dd');
    if (!acc[date]) acc[date] = [];
    acc[date].push(appointment);
    return acc;
  }, {});

  const sortedDates = Object.keys(groupedAppointments).sort();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Citas Médicas</h1>
          <p className="text-gray-500">Gestiona las citas de tu clínica</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Cita
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Programar Nueva Cita</DialogTitle>
              <DialogDescription>
                Completa la información de la cita.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="patient">Paciente *</Label>
                <Select
                  value={formData.patient_id}
                  onValueChange={(value) => setFormData({ ...formData, patient_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar paciente" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="scheduled_at">Fecha y hora *</Label>
                  <Input
                    id="scheduled_at"
                    type="datetime-local"
                    value={formData.scheduled_at}
                    onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duración (minutos)</Label>
                  <Select
                    value={formData.duration_minutes.toString()}
                    onValueChange={(value) => setFormData({ ...formData, duration_minutes: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutos</SelectItem>
                      <SelectItem value="30">30 minutos</SelectItem>
                      <SelectItem value="45">45 minutos</SelectItem>
                      <SelectItem value="60">1 hora</SelectItem>
                      <SelectItem value="90">1 hora 30 min</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Tipo de cita</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'in_person' | 'telemedicine') => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_person">Presencial</SelectItem>
                    <SelectItem value="telemedicine">Telemedicina</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.type === 'telemedicine' && (
                <div className="space-y-2">
                  <Label htmlFor="meeting_link">Enlace de reunión</Label>
                  <Input
                    id="meeting_link"
                    placeholder="https://meet.google.com/..."
                    value={formData.meeting_link}
                    onChange={(e) => setFormData({ ...formData, meeting_link: e.target.value })}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea
                  id="notes"
                  placeholder="Notas adicionales sobre la cita"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <DialogFooter>
                <Button type="submit">Programar Cita</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : sortedDates.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No hay citas programadas</p>
            </CardContent>
          </Card>
        ) : (
          sortedDates.map((date) => (
            <Card key={date}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  {format(parseISO(date), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {groupedAppointments[date].map((appointment: any) => (
                    <div
                      key={appointment.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-center min-w-[70px]">
                          <p className="text-lg font-semibold text-gray-900">
                            {format(parseISO(appointment.scheduled_at), 'HH:mm')}
                          </p>
                          <p className="text-xs text-gray-500">
                            {appointment.duration_minutes} min
                          </p>
                        </div>
                        <div className="h-10 w-px bg-gray-300" />
                        <div>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <p className="font-medium text-gray-900">
                              {appointment.patient?.full_name}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                            <span className="flex items-center gap-1">
                              {getTypeIcon(appointment.type)}
                              {getTypeLabel(appointment.type)}
                            </span>
                            {appointment.meeting_link && (
                              <a
                                href={appointment.meeting_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                Unirse
                              </a>
                            )}
                          </div>
                          {appointment.notes && (
                            <p className="text-sm text-gray-500 mt-1">
                              {appointment.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(appointment.status)}>
                          {getStatusLabel(appointment.status)}
                        </Badge>
                        {appointment.status === 'scheduled' && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-green-600"
                              onClick={() => handleComplete(appointment.id)}
                              title="Marcar como completada"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-600"
                              onClick={() => openCancelDialog(appointment)}
                              title="Cancelar cita"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Cancel Dialog */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancelar Cita</DialogTitle>
            <DialogDescription>
              ¿Por qué deseas cancelar la cita de {selectedAppointment?.patient?.full_name}?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo de cancelación</Label>
            <Textarea
              id="reason"
              placeholder="Ingresa el motivo de la cancelación"
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCancelDialogOpen(false)}>
              Volver
            </Button>
            <Button variant="destructive" onClick={handleCancel}>
              Cancelar Cita
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
