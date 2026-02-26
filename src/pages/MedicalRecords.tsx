import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useMedicalRecords } from '@/hooks/useMedicalRecords';
import { usePatients } from '@/hooks/usePatients';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  FileText,
  Plus,
  Pill,
  Calendar,
  User,
  Stethoscope,
  Clipboard,
  Activity,
  Trash2,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function MedicalRecords() {
  const { profile } = useAuth();
  const clinicId = profile?.clinic_id || '';
  
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const { patients } = usePatients(clinicId);
  const { records, loading, createRecord, addPrescription, deletePrescription } = useMedicalRecords(selectedPatientId);
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isPrescriptionDialogOpen, setIsPrescriptionDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  
  const [recordForm, setRecordForm] = useState({
    chief_complaint: '',
    present_illness_history: '',
    physical_examination: '',
    diagnosis: '',
    treatment_plan: '',
    notes: '',
  });

  const [prescriptionForm, setPrescriptionForm] = useState({
    medication_name: '',
    generic_name: '',
    dosage: '',
    frequency: '',
    duration_days: '',
    instructions: '',
  });

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    
    const result = await createRecord({
      ...recordForm,
      patient_id: selectedPatientId,
      appointment_id: null,
      created_by: profile?.id || '',
    });
    
    if (result.success) {
      setIsCreateDialogOpen(false);
      setRecordForm({
        chief_complaint: '',
        present_illness_history: '',
        physical_examination: '',
        diagnosis: '',
        treatment_plan: '',
        notes: '',
      });
    }
  };

  const handleAddPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    
    const result = await addPrescription({
      ...prescriptionForm,
      record_id: selectedRecord.id,
      duration_days: prescriptionForm.duration_days ? parseInt(prescriptionForm.duration_days) : null,
    });
    
    if (result.success) {
      setIsPrescriptionDialogOpen(false);
      setPrescriptionForm({
        medication_name: '',
        generic_name: '',
        dosage: '',
        frequency: '',
        duration_days: '',
        instructions: '',
      });
      setSelectedRecord(null);
    }
  };

  const openPrescriptionDialog = (record: any) => {
    setSelectedRecord(record);
    setIsPrescriptionDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Historiales Médicos</h1>
          <p className="text-gray-500">Gestiona los historiales médicos de los pacientes</p>
        </div>
      </div>

      {/* Patient Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Label className="text-sm font-medium whitespace-nowrap">Seleccionar Paciente:</Label>
            <Select
              value={selectedPatientId}
              onValueChange={setSelectedPatientId}
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Buscar y seleccionar paciente..." />
              </SelectTrigger>
              <SelectContent>
                {patients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPatientId && (
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Historial
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Nuevo Historial Médico</DialogTitle>
                    <DialogDescription>
                      Registra una nueva consulta médica.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateRecord} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="chief_complaint">Motivo de consulta</Label>
                      <Textarea
                        id="chief_complaint"
                        placeholder="¿Por qué el paciente consulta?"
                        value={recordForm.chief_complaint}
                        onChange={(e) => setRecordForm({ ...recordForm, chief_complaint: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="present_illness_history">Historia de la enfermedad actual</Label>
                      <Textarea
                        id="present_illness_history"
                        placeholder="Descripción detallada de los síntomas"
                        value={recordForm.present_illness_history}
                        onChange={(e) => setRecordForm({ ...recordForm, present_illness_history: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="physical_examination">Examen físico</Label>
                      <Textarea
                        id="physical_examination"
                        placeholder="Hallazgos del examen físico"
                        value={recordForm.physical_examination}
                        onChange={(e) => setRecordForm({ ...recordForm, physical_examination: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="diagnosis">Diagnóstico</Label>
                      <Textarea
                        id="diagnosis"
                        placeholder="Diagnóstico o diagnósticos diferenciales"
                        value={recordForm.diagnosis}
                        onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="treatment_plan">Plan de tratamiento</Label>
                      <Textarea
                        id="treatment_plan"
                        placeholder="Tratamiento recomendado"
                        value={recordForm.treatment_plan}
                        onChange={(e) => setRecordForm({ ...recordForm, treatment_plan: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Notas adicionales</Label>
                      <Textarea
                        id="notes"
                        placeholder="Notas, recomendaciones o seguimiento"
                        value={recordForm.notes}
                        onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
                      />
                    </div>

                    <DialogFooter>
                      <Button type="submit">Guardar Historial</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Records List */}
      {selectedPatientId ? (
        <div className="space-y-4">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : records.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No hay historiales médicos para este paciente</p>
              </CardContent>
            </Card>
          ) : (
            <Accordion type="single" collapsible className="space-y-4">
              {records.map((record) => (
                <AccordionItem key={record.id} value={record.id} className="border rounded-lg bg-white">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline">
                    <div className="flex items-center gap-4 text-left">
                      <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Calendar className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {format(new Date(record.created_at), "d 'de' MMMM 'de' yyyy", { locale: es })}
                        </p>
                        <p className="text-sm text-gray-500">
                          {record.chief_complaint?.substring(0, 60)}...
                        </p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="space-y-4">
                      {record.chief_complaint && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Stethoscope className="h-4 w-4" />
                            Motivo de consulta
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">{record.chief_complaint}</p>
                        </div>
                      )}

                      {record.present_illness_history && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Clipboard className="h-4 w-4" />
                            Historia de la enfermedad
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">{record.present_illness_history}</p>
                        </div>
                      )}

                      {record.physical_examination && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Activity className="h-4 w-4" />
                            Examen físico
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">{record.physical_examination}</p>
                        </div>
                      )}

                      {record.diagnosis && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Diagnóstico
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">{record.diagnosis}</p>
                        </div>
                      )}

                      {record.treatment_plan && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Activity className="h-4 w-4" />
                            Plan de tratamiento
                          </h4>
                          <p className="text-sm text-gray-600 mt-1">{record.treatment_plan}</p>
                        </div>
                      )}

                      {record.notes && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-700">Notas adicionales</h4>
                          <p className="text-sm text-gray-600 mt-1">{record.notes}</p>
                        </div>
                      )}

                      {/* Prescriptions */}
                      <div className="pt-4 border-t">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Pill className="h-4 w-4" />
                            Prescripciones
                          </h4>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openPrescriptionDialog(record)}
                          >
                            <Plus className="mr-1 h-3 w-3" />
                            Agregar
                          </Button>
                        </div>
                        {record.prescriptions && record.prescriptions.length > 0 ? (
                          <div className="space-y-2">
                            {record.prescriptions.map((prescription: any) => (
                              <div
                                key={prescription.id}
                                className="p-3 bg-gray-50 rounded-lg flex items-center justify-between"
                              >
                                <div>
                                  <p className="font-medium text-sm">{prescription.medication_name}</p>
                                  <p className="text-xs text-gray-500">
                                    {prescription.dosage} - {prescription.frequency}
                                    {prescription.duration_days && ` (${prescription.duration_days} días)`}
                                  </p>
                                  {prescription.instructions && (
                                    <p className="text-xs text-gray-600 mt-1">
                                      {prescription.instructions}
                                    </p>
                                  )}
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-600 h-8 w-8"
                                  onClick={() => deletePrescription(prescription.id, record.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">No hay prescripciones</p>
                        )}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center text-gray-500">
            <User className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>Selecciona un paciente para ver sus historiales médicos</p>
          </CardContent>
        </Card>
      )}

      {/* Prescription Dialog */}
      <Dialog open={isPrescriptionDialogOpen} onOpenChange={setIsPrescriptionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar Prescripción</DialogTitle>
            <DialogDescription>
              Agrega un medicamento a la receta.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddPrescription} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="medication_name">Nombre del medicamento *</Label>
              <Input
                id="medication_name"
                value={prescriptionForm.medication_name}
                onChange={(e) => setPrescriptionForm({ ...prescriptionForm, medication_name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="generic_name">Nombre genérico</Label>
              <Input
                id="generic_name"
                value={prescriptionForm.generic_name}
                onChange={(e) => setPrescriptionForm({ ...prescriptionForm, generic_name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dosage">Dosis *</Label>
                <Input
                  id="dosage"
                  placeholder="Ej: 500mg"
                  value={prescriptionForm.dosage}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, dosage: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="frequency">Frecuencia *</Label>
                <Input
                  id="frequency"
                  placeholder="Ej: Cada 8 horas"
                  value={prescriptionForm.frequency}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, frequency: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration_days">Duración (días)</Label>
                <Input
                  id="duration_days"
                  type="number"
                  value={prescriptionForm.duration_days}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, duration_days: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="instructions">Instrucciones</Label>
              <Textarea
                id="instructions"
                placeholder="Instrucciones especiales para el paciente"
                value={prescriptionForm.instructions}
                onChange={(e) => setPrescriptionForm({ ...prescriptionForm, instructions: e.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type="submit">Agregar Medicamento</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
