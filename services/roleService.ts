import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserRole } from '../types/User';
import { authService } from './authService';
import { supabase } from './supabaseClient';

export interface SwitchRoleResponse {
  success: boolean;
  role?: UserRole;
  message?: string;
  error?: string;
}

const SESSION_KEY = 'supabase.session';

export const roleService = {
  /**
   * Calls the database function to switch the user's role and updates the stored session.
   * @param userId The ID of the user switching roles.
   * @param targetRole The role to switch to.
   * @returns A response object indicating success or failure.
   */
  async switchUserRole(
    userId: string,
    targetRole: UserRole
  ): Promise<SwitchRoleResponse> {
    if (!userId) {
      return { success: false, error: 'User ID is required.' };
    }

    const updateData: { role: UserRole; specialties?: any[] } = {
      role: targetRole,
    };

    if (targetRole === 'agent') {
      updateData.specialties = []; // Initialize specialties as an empty JSON array for new agents
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', userId)
      .select('role')
      .single();

    if (error) {
      console.error('Error switching role:', error);
      return { success: false, error: error.message };
    }

    try {
      // Obtener la sesión actual
      const session = await authService.getSession();
      if (session) {
        // Actualizar el role en los datos de usuario de la sesión
        if (session.user.user_metadata) {
          session.user.user_metadata.role = targetRole;
        } else {
          session.user.user_metadata = { role: targetRole };
        }
        // Guardar la sesión actualizada
        await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
      }
    } catch (e) {
      console.error('Error updating session in storage:', e);
      // No fallamos la operación si falla la actualización del storage
      // ya que el rol ya se actualizó en la base de datos
    }

    return {
      success: true,
      role: data.role as UserRole,
      message: 'Role switched successfully.',
    };
  },
}; 