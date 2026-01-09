import {
    ApiResponse,
    DbFavorite,
    FavoriteInsert,
    PaginatedResponse,
    PropertyWithAgent
} from '../types/supabase';
import { BaseService } from './baseService';
import { supabase } from './supabaseClient';
import { propertyService } from './propertyService';

export class FavoriteService extends BaseService {
  constructor() {
    super({ enableLogging: true });
  }

  /**
   * Add property to favorites
   */
  async addToFavorites(propertyId: string): Promise<ApiResponse<DbFavorite>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Check if already favorited
      const { data: existing } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('property_id', propertyId)
        .single();

      if (existing) {
        return { data: null, error: 'Ya está en favoritos', success: false };
      }

      // Verify property exists
      const { data: property } = await supabase
        .from('properties')
        .select('id')
        .eq('id', propertyId)
        .single();

      if (!property) {
        return { data: null, error: 'Propiedad no encontrada', success: false };
      }

      // Create favorite
      const favoriteData: FavoriteInsert = {
        user_id: user.id,
        property_id: propertyId
      };

      const result = await this.create<DbFavorite>('favorites', favoriteData);

      // Update property favorites count
      if (result.success) {
        await this.updatePropertyFavoritesCount(propertyId);
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Remove property from favorites
   */
  async removeFromFavorites(propertyId: string): Promise<ApiResponse<void>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Find the favorite record
      const { data: favorite, error: findError } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('property_id', propertyId)
        .single();

      // If favorite doesn't exist, consider it already removed (success)
      if (findError && findError.code === 'PGRST116') {
        return { data: null, error: null, success: true };
      }

      if (findError || !favorite) {
        return { data: null, error: findError?.message || 'Error al buscar favorito', success: false };
      }

      // Delete favorite
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', favorite.id);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Update property favorites count
      await this.updatePropertyFavoritesCount(propertyId);

      return { data: null, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Toggle favorite status
   */
  async toggleFavorite(propertyId: string): Promise<ApiResponse<{ 
    isFavorited: boolean; 
    favorite?: DbFavorite 
  }>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Check if already favorited
      const { data: existing } = await supabase
        .from('favorites')
        .select('*')
        .eq('user_id', user.id)
        .eq('property_id', propertyId)
        .single();

      if (existing) {
        // Remove from favorites
        const removeResult = await this.removeFromFavorites(propertyId);
        if (removeResult.success) {
          return { 
            data: { isFavorited: false }, 
            error: null, 
            success: true 
          };
        } else {
          return { data: null, error: removeResult.error, success: false };
        }
      } else {
        // Add to favorites
        const addResult = await this.addToFavorites(propertyId);
        if (addResult.success) {
          return { 
            data: { isFavorited: true, favorite: addResult.data! }, 
            error: null, 
            success: true 
          };
        } else {
          return { data: null, error: addResult.error, success: false };
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Check if property is favorited by user
   */
  async isFavorited(propertyId: string): Promise<ApiResponse<boolean>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: false, error: null, success: true };
    }

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('property_id', propertyId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        return { data: null, error: error.message, success: false };
      }

      return { data: !!data, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get user's favorite properties
   */
  async getUserFavorites(
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<PropertyWithAgent[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      console.log('🔍 FavoriteService.getUserFavorites - user.id:', user.id, 'page:', page, 'limit:', limit);

      // Get favorites with properties (images are already in properties.images field)
      const { data, error, count } = await supabase
        .from('favorites')
        .select(`
          created_at,
          property:properties!favorites_property_id_fkey(
            *,
            agent:profiles!properties_agent_id_fkey(
              id, first_name, last_name, avatar_url, phone,
              company_name, verified_agent, rating
            )
          )
        `, { count: 'exact' })
        .eq('user_id', user.id)
        .range((page - 1) * limit, page * limit - 1)
        .order('created_at', { ascending: false });

      console.log('📊 Supabase query result:', {
        dataLength: data?.length || 0,
        count,
        error: error?.message,
        errorDetails: error
      });

      if (error) {
        console.error('❌ Supabase error:', error);
        return { data: null, error: error.message, success: false };
      }

      // Extract properties from favorites with property data
      console.log('🔄 Processing favorites data...');
      console.log('Raw data before filter:', data?.map(f => ({ hasProperty: !!f.property, propertyId: f.property?.id })));

      // Extract properties from favorites - images are already included in properties.images field
      const properties = (data as any[])
        .filter((fav) => {
          const hasProperty = !!fav.property;
          if (!hasProperty) {
            console.warn('⚠️ Favorite without property data:', fav);
          }
          return hasProperty;
        })
        .map((fav, index) => {
          const property = fav.property as any;

          console.log(`🏠 Processing property ${index + 1}:`, {
            id: property.id,
            title: property.title,
            hasImages: !!property.images,
            imagesCount: property.images?.length || 0
          });

          // Transform image paths to full URLs using propertyService
          if (property.main_image_url) {
            property.main_image_url = propertyService.getPropertyImageUrl(property.main_image_url);
          }
          if (property.images && Array.isArray(property.images)) {
            property.images = property.images.map((img: string) => propertyService.getPropertyImageUrl(img));
          } else {
            property.images = [];
          }
          // Transform agent avatar URL
          if (property.agent?.avatar_url) {
            const { data } = supabase.storage.from('avatars').getPublicUrl(property.agent.avatar_url);
            property.agent.avatar_url = data?.publicUrl || property.agent.avatar_url;
          }

          return property as PropertyWithAgent;
        });

      console.log('✅ Final properties count:', properties.length);

      return {
        data: properties,
        error: null,
        success: true,
        pagination: {
          page,
          limit,
          total: count || 0,
          totalPages: Math.ceil((count || 0) / limit)
        }
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get user's favorite property IDs (for quick lookup)
   */
  async getUserFavoriteIds(): Promise<ApiResponse<string[]>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: [], error: null, success: true };
    }

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('property_id')
        .eq('user_id', user.id);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const propertyIds = data.map(fav => fav.property_id);
      return { data: propertyIds, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get favorite count for a property
   */
  async getPropertyFavoriteCount(propertyId: string): Promise<ApiResponse<number>> {
    try {
      const { count, error } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('property_id', propertyId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: count || 0, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get multiple properties favorite status for user
   */
  async getMultiplePropertiesFavoriteStatus(
    propertyIds: string[]
  ): Promise<ApiResponse<{ [propertyId: string]: boolean }>> {
    const user = await this.getCurrentUser();
    if (!user) {
      const result: { [propertyId: string]: boolean } = {};
      propertyIds.forEach(id => result[id] = false);
      return { data: result, error: null, success: true };
    }

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('property_id')
        .eq('user_id', user.id)
        .in('property_id', propertyIds);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const favoritePropertyIds = new Set(data.map(fav => fav.property_id));
      const result: { [propertyId: string]: boolean } = {};
      
      propertyIds.forEach(id => {
        result[id] = favoritePropertyIds.has(id);
      });

      return { data: result, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get user's favorite statistics
   */
  async getUserFavoriteStats(): Promise<ApiResponse<{
    total: number;
    forSale: number;
    forRent: number;
    averagePrice: number;
    newestFavorite: string | null;
  }>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          created_at,
          property:properties!favorites_property_id_fkey(
            operation_type, price
          )
        `)
        .eq('user_id', user.id)
        .not('property', 'is', null);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const stats = data.reduce((acc, fav) => {
        if (!fav.property) return acc;
        
        acc.total++;
        if ((fav.property as any).operation_type === 'sale') {
          acc.forSale++;
        } else if ((fav.property as any).operation_type === 'rent') {
          acc.forRent++;
        }
        
        acc.totalPrice += (fav.property as any).price || 0;
        
        if (!acc.newestFavorite || (fav.created_at ?? '') > acc.newestFavorite) {
          acc.newestFavorite = fav.created_at ?? '';
        }
        
        return acc;
      }, {
        total: 0,
        forSale: 0,
        forRent: 0,
        totalPrice: 0,
        newestFavorite: null as string | null
      });

      const result = {
        total: stats.total,
        forSale: stats.forSale,
        forRent: stats.forRent,
        averagePrice: stats.total > 0 ? stats.totalPrice / stats.total : 0,
        newestFavorite: stats.newestFavorite
      };

      return { data: result, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Clear all user favorites
   */
  async clearAllFavorites(): Promise<ApiResponse<void>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: null, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get most favorited properties (for trending/popular)
   */
  async getMostFavoritedProperties(
    limit: number = 10
  ): Promise<ApiResponse<PropertyWithAgent[]>> {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select(`
          *,
          agent:profiles!properties_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone,
            company_name, verified_agent, rating
          )
        `)
        .eq('status', 'active')
        .order('favorites_count', { ascending: false })
        .limit(limit);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Transform image paths to full URLs
      const properties = (data as any[]).map((property: any) => {
        // Transform image paths to full URLs using propertyService
        if (property.main_image_url) {
          property.main_image_url = propertyService.getPropertyImageUrl(property.main_image_url);
        }
        if (property.images && Array.isArray(property.images)) {
          property.images = property.images.map((img: string) => propertyService.getPropertyImageUrl(img));
        } else {
          property.images = [];
        }
        // Transform agent avatar URL
        if (property.agent?.avatar_url) {
          const { data } = supabase.storage.from('avatars').getPublicUrl(property.agent.avatar_url);
          property.agent.avatar_url = data?.publicUrl || property.agent.avatar_url;
        }
        return property;
      });

      return { data: properties as PropertyWithAgent[], error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Update property favorites count (internal helper)
   */
  private async updatePropertyFavoritesCount(propertyId: string): Promise<void> {
    try {
      const { count } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('property_id', propertyId);

      await supabase
        .from('properties')
        .update({ 
          favorites_count: count || 0,
          updated_at: new Date().toISOString()
        })
        .eq('id', propertyId);
    } catch (error) {
      console.error('Error updating property favorites count:', error);
    }
  }
}

export const favoriteService = new FavoriteService(); 