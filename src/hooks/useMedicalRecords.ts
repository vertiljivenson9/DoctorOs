import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { MedicalRecord, Prescription } from '@/types/database';

interface MedicalRecordWithPrescriptions extends MedicalRecord {
  prescriptions?: Prescription[];
}

export function useMedicalRecords(patientId?: string) {
  const [records, setRecords] = useState<MedicalRecordWithPrescriptions[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = useCallback(async () => {
    if (!patientId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('medical_records')
        .select(`
          *,
          prescriptions(*)
        `)
        .eq('patient_id', patientId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRecords((data as MedicalRecordWithPrescriptions[]) || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const createRecord = async (recordData: any) => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .insert([recordData])
        .select()
        .single();

      if (error) throw error;
      
      setRecords(prev => [{ ...(data as MedicalRecord), prescriptions: [] }, ...prev]);
      return { success: true, data: data as MedicalRecord };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateRecord = async (id: string, updates: any) => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setRecords(prev => prev.map(r => r.id === id ? { ...r, ...(data as MedicalRecord) } as MedicalRecordWithPrescriptions : r));
      return { success: true, data: data as MedicalRecord };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const addPrescription = async (prescriptionData: any) => {
    try {
      const { data, error } = await supabase
        .from('prescriptions')
        .insert([prescriptionData])
        .select()
        .single();

      if (error) throw error;
      
      setRecords(prev => prev.map(r => {
        if (r.id === prescriptionData.record_id) {
          return {
            ...r,
            prescriptions: [...(r.prescriptions || []), data as Prescription],
          };
        }
        return r;
      }));
      
      return { success: true, data: data as Prescription };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deletePrescription = async (id: string, recordId: string) => {
    try {
      const { error } = await supabase
        .from('prescriptions')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setRecords(prev => prev.map(r => {
        if (r.id === recordId) {
          return {
            ...r,
            prescriptions: r.prescriptions?.filter(p => p.id !== id) || [],
          };
        }
        return r;
      }));
      
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      const { error } = await supabase
        .from('medical_records')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setRecords(prev => prev.filter(r => r.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    records,
    loading,
    error,
    refetch: fetchRecords,
    createRecord,
    updateRecord,
    addPrescription,
    deletePrescription,
    deleteRecord,
  };
}
