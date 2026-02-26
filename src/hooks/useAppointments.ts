import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { AppointmentWithDetails, TodayAppointment } from '@/types/database';

export function useAppointments(clinicId?: string) {
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    if (!clinicId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patient:patients(*),
          doctor:profiles(*)
        `)
        .eq('clinic_id', clinicId)
        .is('deleted_at', null)
        .order('scheduled_at', { ascending: true });

      if (error) throw error;
      setAppointments((data as AppointmentWithDetails[]) || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [clinicId]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const getTodayAppointments = async (date?: string) => {
    if (!clinicId) return [];
    
    try {
      const { data, error } = await supabase
        .rpc('get_today_appointments', {
          p_clinic_id: clinicId,
          p_date: date || new Date().toISOString().split('T')[0],
        });

      if (error) throw error;
      return (data as TodayAppointment[]) || [];
    } catch (err) {
      console.error('Error fetching today appointments:', err);
      return [];
    }
  };

  const createAppointment = async (appointmentData: any) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert([appointmentData])
        .select(`
          *,
          patient:patients(*),
          doctor:profiles(*)
        `)
        .single();

      if (error) throw error;
      
      setAppointments(prev => [...prev, data as AppointmentWithDetails]);
      return { success: true, data: data as AppointmentWithDetails };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateAppointment = async (id: string, updates: any) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select(`
          *,
          patient:patients(*),
          doctor:profiles(*)
        `)
        .single();

      if (error) throw error;
      
      setAppointments(prev => prev.map(a => a.id === id ? data as AppointmentWithDetails : a));
      return { success: true, data: data as AppointmentWithDetails };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const cancelAppointment = async (id: string, reason?: string) => {
    return updateAppointment(id, {
      status: 'cancelled',
      cancellation_reason: reason || null,
    });
  };

  const completeAppointment = async (id: string) => {
    return updateAppointment(id, { status: 'completed' });
  };

  const deleteAppointment = async (id: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setAppointments(prev => prev.filter(a => a.id !== id));
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    appointments,
    loading,
    error,
    refetch: fetchAppointments,
    getTodayAppointments,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    completeAppointment,
    deleteAppointment,
  };
}
