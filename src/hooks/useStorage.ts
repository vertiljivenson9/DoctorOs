import { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface UploadOptions {
  bucket: 'patient-files' | 'prescriptions' | 'avatars';
  path: string;
  file: File;
}

export function useStorage() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadFile = async ({ bucket, path, file }: UploadOptions) => {
    try {
      setUploading(true);
      setProgress(0);

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(data.path);

      setProgress(100);
      return { 
        success: true, 
        path: data.path, 
        publicUrl,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      };
    } catch (err: any) {
      return { success: false, error: err.message };
    } finally {
      setUploading(false);
    }
  };

  const deleteFile = async (bucket: string, path: string) => {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);

      if (error) throw error;
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const getPublicUrl = (bucket: string, path: string) => {
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    return publicUrl;
  };

  const downloadFile = async (bucket: string, path: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .download(path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  return {
    uploadFile,
    deleteFile,
    getPublicUrl,
    downloadFile,
    uploading,
    progress,
  };
}
