// Tipos basados en el esquema de Supabase ClinicOS

export type UserRole = 'admin' | 'doctor' | 'assistant';
export type SubscriptionStatus = 'trial' | 'active' | 'past_due' | 'cancelled';
export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled' | 'no_show';
export type AppointmentType = 'in_person' | 'telemedicine';
export type Gender = 'male' | 'female' | 'other' | 'not_specified';
export type NotificationType = 'appointment_reminder' | 'appointment_confirmation' | 'system' | 'billing';
export type MessageType = 'email' | 'whatsapp' | 'sms';
export type AuditAction = 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE';

// Database interface for Supabase
export interface Database {
  public: {
    Tables: {
      clinics: {
        Row: Clinic;
        Insert: Omit<Clinic, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Clinic>;
      };
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'>;
        Update: Partial<Profile>;
      };
      patients: {
        Row: Patient;
        Insert: Omit<Patient, 'id' | 'created_at' | 'updated_at' | 'deleted_at'>;
        Update: Partial<Patient>;
      };
      appointments: {
        Row: Appointment;
        Insert: Omit<Appointment, 'id' | 'created_at' | 'updated_at' | 'deleted_at'>;
        Update: Partial<Appointment>;
      };
      medical_records: {
        Row: MedicalRecord;
        Insert: Omit<MedicalRecord, 'id' | 'created_at' | 'updated_at' | 'deleted_at'>;
        Update: Partial<MedicalRecord>;
      };
      prescriptions: {
        Row: Prescription;
        Insert: Omit<Prescription, 'id' | 'created_at'>;
        Update: Partial<Prescription>;
      };
    };
  };
}

export interface Clinic {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  timezone: string;
  subscription_status: SubscriptionStatus;
  subscription_ends_at: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  specialty: string | null;
  license_number: string | null;
  avatar_url: string | null;
  clinic_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClinicStaff {
  id: string;
  clinic_id: string;
  profile_id: string;
  role: UserRole;
  joined_at: string;
}

export interface Patient {
  id: string;
  clinic_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  date_of_birth: string | null;
  gender: Gender | null;
  address: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  insurance_provider: string | null;
  insurance_number: string | null;
  allergies: string | null;
  chronic_conditions: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Appointment {
  id: string;
  clinic_id: string;
  patient_id: string;
  doctor_id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: AppointmentStatus;
  type: AppointmentType;
  notes: string | null;
  meeting_link: string | null;
  cancellation_reason: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface AppointmentWithDetails extends Appointment {
  patient?: Patient;
  doctor?: Profile;
}

export interface MedicalRecord {
  id: string;
  patient_id: string;
  appointment_id: string | null;
  chief_complaint: string | null;
  present_illness_history: string | null;
  physical_examination: string | null;
  diagnosis: string | null;
  treatment_plan: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Prescription {
  id: string;
  record_id: string;
  medication_name: string;
  generic_name: string | null;
  dosage: string;
  frequency: string;
  duration_days: number | null;
  instructions: string | null;
  created_at: string;
}

export interface Attachment {
  id: string;
  patient_id: string;
  record_id: string | null;
  file_name: string;
  file_type: string | null;
  file_size: number | null;
  storage_path: string;
  storage_bucket: string;
  uploaded_by: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  data_json: Record<string, any> | null;
  created_at: string;
}

export interface MessageTemplate {
  id: string;
  clinic_id: string | null;
  name: string;
  type: MessageType;
  subject: string | null;
  body: string;
  variables: string[];
  is_default: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  table_name: string;
  record_id: string;
  action: AuditAction;
  old_data: Record<string, any> | null;
  new_data: Record<string, any> | null;
  performed_by: string | null;
  performed_at: string;
}

export interface TodayAppointment {
  appointment_id: string;
  patient_name: string;
  patient_phone: string | null;
  doctor_name: string;
  scheduled_at: string;
  duration_minutes: number;
  status: AppointmentStatus;
  type: AppointmentType;
}
