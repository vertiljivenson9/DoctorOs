import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePatients } from '@/hooks/usePatients';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Pill,
  Printer,
  User,
  Calendar,
  Search,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface PrescriptionWithDetails {
  id: string;
  medication_name: string;
  generic_name: string | null;
  dosage: string;
  frequency: string;
  duration_days: number | null;
  instructions: string | null;
  created_at: string;
  record_id: string;
  patient?: {
    id: string;
    full_name: string;
  };
  doctor?: {
    full_name: string;
    specialty: string | null;
  };
}

export function Prescriptions() {
  const { profile } = useAuth();
  const clinicId = profile?.clinic_id || '';
  
  const { patients } = usePatients(clinicId);
  const [prescriptions, setPrescriptions] = useState<PrescriptionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPrescriptions();
  }, [clinicId, selectedPatientId]);

  const fetchPrescriptions = async () => {
    if (!clinicId) return;
    
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('prescriptions')
        .select(`
          *,
          record:medical_records(
            patient_id,
            patient:patients(id, full_name),
            created_by,
            doctor:profiles(full_name, specialty)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedData = data?.map((p: any) => ({
        ...p,
        patient: p.record?.patient,
        doctor: p.record?.doctor,
      })) || [];

      setPrescriptions(formattedData);
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredPrescriptions = prescriptions.filter(p => {
    const matchesPatient = selectedPatientId ? p.patient?.id === selectedPatientId : true;
    const matchesSearch = searchQuery 
      ? p.medication_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.patient?.full_name.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesPatient && matchesSearch;
  });

  const handlePrint = (prescription: PrescriptionWithDetails) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receta Médica</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
          .clinic-name { font-size: 24px; font-weight: bold; }
          .doctor-info { margin-top: 10px; }
          .section { margin-bottom: 25px; }
          .label { font-weight: bold; color: #666; }
          .value { font-size: 16px; margin-top: 5px; }
          .medication { background: #f5f5f5; padding: 20px; border-radius: 8px; margin-top: 20px; }
          .medication-name { font-size: 20px; font-weight: bold; color: #333; }
          .footer { margin-top: 50px; text-align: center; border-top: 1px solid #ddd; padding-top: 20px; }
          .signature-line { border-top: 1px solid #333; width: 300px; margin: 50px auto 10px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="clinic-name">RECETA MÉDICA</div>
          <div class="doctor-info">
            <strong>Dr. ${prescription.doctor?.full_name || 'N/A'}</strong><br>
            ${prescription.doctor?.specialty || 'Médico'}
          </div>
        </div>
        
        <div class="section">
          <div class="label">Paciente:</div>
          <div class="value">${prescription.patient?.full_name || 'N/A'}</div>
        </div>
        
        <div class="section">
          <div class="label">Fecha:</div>
          <div class="value">${format(new Date(prescription.created_at), "d 'de' MMMM 'de' yyyy", { locale: es })}</div>
        </div>
        
        <div class="medication">
          <div class="medication-name">${prescription.medication_name}</div>
          ${prescription.generic_name ? `<div style="color: #666; margin-top: 5px;">${prescription.generic_name}</div>` : ''}
          <div style="margin-top: 15px;">
            <strong>Dosis:</strong> ${prescription.dosage}<br>
            <strong>Frecuencia:</strong> ${prescription.frequency}<br>
            ${prescription.duration_days ? `<strong>Duración:</strong> ${prescription.duration_days} días<br>` : ''}
            ${prescription.instructions ? `<strong>Instrucciones:</strong> ${prescription.instructions}` : ''}
          </div>
        </div>
        
        <div class="footer">
          <div class="signature-line"></div>
          <div>Firma del Médico</div>
          <div style="margin-top: 20px; font-size: 12px; color: #666;">
            Esta receta tiene validez de 30 días a partir de la fecha de emisión.
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prescripciones Médicas</h1>
          <p className="text-gray-500">Gestiona las recetas médicas de los pacientes</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Select
                value={selectedPatientId}
                onValueChange={setSelectedPatientId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filtrar por paciente..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos los pacientes</SelectItem>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar medicamento..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prescriptions List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-8 text-center">
            <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : filteredPrescriptions.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                <Pill className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No hay prescripciones registradas</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredPrescriptions.map((prescription) => (
            <Card key={prescription.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Pill className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{prescription.medication_name}</CardTitle>
                      {prescription.generic_name && (
                        <p className="text-xs text-gray-500">{prescription.generic_name}</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <User className="h-4 w-4" />
                  {prescription.patient?.full_name || 'N/A'}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(prescription.created_at), 'dd/MM/yyyy')}
                </div>
                <div className="bg-gray-50 p-3 rounded-lg space-y-1">
                  <p className="text-sm"><strong>Dosis:</strong> {prescription.dosage}</p>
                  <p className="text-sm"><strong>Frecuencia:</strong> {prescription.frequency}</p>
                  {prescription.duration_days && (
                    <p className="text-sm"><strong>Duración:</strong> {prescription.duration_days} días</p>
                  )}
                  {prescription.instructions && (
                    <p className="text-sm text-gray-600">{prescription.instructions}</p>
                  )}
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => handlePrint(prescription)}
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Imprimir Receta
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
