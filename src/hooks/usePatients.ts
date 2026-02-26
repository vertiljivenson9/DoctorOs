import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Patient } from '@/types/database';

export function usePatients(clinicId?: string) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPatients = useCallback(async () => {
    if (!clinicId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('clinic_id', clinicId)
        .is('deleted_at', null)
        .order('full_name');

      if (error) throw error;
      setPatients((data as Patient[]) || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [clinicId]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const createPatient = async (patientData: any) => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .insert([patientData])
        .select()
        .single();

      if (error) throw error;
      
      setPatients(prev => [...prev, data as Patient]);
      return { success: true, data: data as Patient };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updatePatient = async (id: string, updates: any) => {
    try {
      const { data, error } = await supabase
        .from('patients')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setPatients(prev => prev.map(p => p.id === id ? data as Patient : p));
      return { success: true, data: data as Patient };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deletePatient = async (id: string) => {
    try {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setPatients(prev => prev.filter(p => p.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const searchPatients = async (query: string) => {
    if (!clinicId || !query.trim()) {
      return patients;
    }
    
    try {
      const { data, error } = await supabase
        .rpc('search_patients', {
          search_clinic_id: clinicId,
          search_query: query,
        });

      if (error) throw error;
      return (data as Patient[]) || [];
    } catch (err) {
      console.error('Error searching patients:', err);
      return patients.filter(p => 
        p.full_name.toLowerCase().includes(query.toLowerCase()) ||
        p.phone?.includes(query) ||
        p.email?.toLowerCase().includes(query.toLowerCase())
      );
    }
  };

  return {
    patients,
    loading,
    error,
    refetch: fetchPatients,
    createPatient,
    updatePatient,
    deletePatient,
    searchPatients,
  };
}
