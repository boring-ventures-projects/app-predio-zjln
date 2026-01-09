import { PostgrestError } from '@supabase/supabase-js';
import { ApiResponse, PaginatedResponse, Database } from '../types/supabase';
import { supabase } from './supabaseClient';

type TableName = keyof Database['public']['Tables'];

export interface BaseServiceConfig {
  enableLogging?: boolean;
  defaultLimit?: number;
}

export class BaseService {
  protected config: BaseServiceConfig;

  constructor(config: BaseServiceConfig = {}) {
    this.config = {
      enableLogging: false,
      defaultLimit: 20,
      ...config,
    };
  }

  /**
   * Get record by ID
   */
  protected async getById<T = any>(
    table: TableName,
    id: string,
    select?: string
  ): Promise<ApiResponse<T>> {
    try {
      const { data, error } = await supabase
        .from(table as any)
        .select(select || '*')
        .eq('id', id)
        .single();

      if (error) {
        this.logError(`Error fetching ${table} by ID`, error);
        return { data: null, error: error.message, success: false };
      }

      return { data: data as T, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logError(`Unexpected error fetching ${table} by ID`, err);
      return { data: null, error: message, success: false };
    }
  }

  /**
   * List records with pagination
   */
  protected async list<T = any>(
    table: TableName,
    options: {
      select?: string;
      filters?: Record<string, any>;
      orderBy?: { column: string; ascending?: boolean };
      page?: number;
      limit?: number;
    } = {}
  ): Promise<PaginatedResponse<T[]>> {
    try {
      const {
        select = '*',
        filters = {},
        orderBy,
        page = 1,
        limit = this.config.defaultLimit || 20,
      } = options;

      const from = (page - 1) * limit;
      const to = from + limit - 1;

      let query = supabase
        .from(table as any)
        .select(select, { count: 'exact' })
        .range(from, to);

      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            query = query.in(key, value);
          } else {
            query = query.eq(key, value);
          }
        }
      });

      // Apply ordering
      if (orderBy) {
        query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
      }

      const { data, error, count } = await query;

      if (error) {
        this.logError(`Error listing ${table}`, error);
        return { data: null, error: error.message, success: false };
      }

      const totalPages = count ? Math.ceil(count / limit) : 0;

      return {
        data: data as T[],
        error: null,
        success: true,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages,
        },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logError(`Unexpected error listing ${table}`, err);
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Create new record
   */
  protected async create<T = any>(
    table: TableName,
    data: Record<string, any>,
    select?: string
  ): Promise<ApiResponse<T>> {
    try {
      const { data: result, error } = await supabase
        .from(table as any)
        .insert(data as any)
        .select(select || '*');

      if (error) {
        this.logError(`Error creating ${table}`, error);
        return { data: null, error: error.message, success: false };
      }

      // Supabase returns an array with one element for inserts
      const createdRecord = Array.isArray(result) ? result[0] : result;

      return { data: createdRecord as T, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logError(`Unexpected error creating ${table}`, err);
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Update record by ID
   */
  protected async update<T = any>(
    table: TableName,
    id: string,
    data: Record<string, any>,
    select?: string
  ): Promise<ApiResponse<T>> {
    try {
      const { data: result, error } = await supabase
        .from(table as any)
        .update(data as any)
        .eq('id', id)
        .select(select || '*')
        .single();

      if (error) {
        this.logError(`Error updating ${table}`, error);
        return { data: null, error: error.message, success: false };
      }

      return { data: result as T, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logError(`Unexpected error updating ${table}`, err);
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Delete record by ID
   */
  protected async delete(
    table: TableName,
    id: string
  ): Promise<ApiResponse<void>> {
    try {
      const { error } = await supabase
        .from(table as any)
        .delete()
        .eq('id', id);

      if (error) {
        this.logError(`Error deleting ${table}`, error);
        return { data: null, error: error.message, success: false };
      }

      return { data: null, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logError(`Unexpected error deleting ${table}`, err);
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Upload file to storage
   */
  protected async uploadFile(
    bucket: string,
    path: string,
    file: ArrayBuffer | Uint8Array,
    options: {
      contentType?: string;
      cacheControl?: string;
      upsert?: boolean;
    } = {}
  ): Promise<ApiResponse<{ path: string; fullUrl: string }>> {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
          contentType: options.contentType || 'application/octet-stream',
          cacheControl: options.cacheControl || '3600',
          upsert: options.upsert || false,
        });

      if (error) {
        this.logError(`Error uploading file to ${bucket}`, error);
        return { data: null, error: error.message, success: false };
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(path);

      return {
        data: {
          path: data.path,
          fullUrl: urlData.publicUrl,
        },
        error: null,
        success: true,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logError(`Unexpected error uploading file`, err);
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get public URL for a file
   */
  protected getPublicUrl(bucket: string, path: string): string {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  /**
   * Execute custom query with error handling
   */
  protected async executeQuery<T>(
    queryFn: () => Promise<{ data: T | null; error: PostgrestError | null }>
  ): Promise<ApiResponse<T>> {
    try {
      const { data, error } = await queryFn();

      if (error) {
        this.logError('Query execution error', error);
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logError('Unexpected query error', err);
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Log errors if logging is enabled
   */
  private logError(message: string, error: any): void {
    if (this.config.enableLogging) {
      console.error(`[BaseService] ${message}:`, error);
    }
  }

  /**
   * Get current user from auth
   */
  protected async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      return null;
    }
    return user;
  }

  /**
   * Check if user has specific role
   */
  protected async checkUserRole(requiredRole: 'client' | 'agent' | 'admin'): Promise<boolean> {
    const user = await this.getCurrentUser();
    if (!user) return false;

    const { data: profile, error } = await supabase
      .from('profiles' as any)
      .select('role')
      .eq('id', user.id)
      .single();

    if (error || !profile) return false;
    return (profile as any)?.role === requiredRole;
  }
} 