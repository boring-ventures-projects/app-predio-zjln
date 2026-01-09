import {
  ApiResponse,
  DbAmenity,
  DbProperty,
  PaginatedResponse,
  PropertyFilters,
  PropertyInsert,
  PropertyUpdate,
  PropertyWithAgent,
  PropertyWithDetails
} from '../types/supabase';
import { BaseService } from './baseService';
import { supabase } from './supabaseClient';

interface PropertySearchOptions {
  filters?: PropertyFilters;
  searchText?: string;
  page?: number;
  limit?: number;
  orderBy?: 'created_at' | 'price' | 'views_count' | 'favorites_count';
  orderDirection?: 'asc' | 'desc';
}

interface PropertyImageUpload {
  uri: string;
  type: string;
  name: string;
}

export class PropertyService extends BaseService {
  constructor() {
    super({ enableLogging: true });
  }

  /**
   * Get property amenities using RPC function
   */
  async getPropertyAmenities(propertyId: string): Promise<ApiResponse<DbAmenity[]>> {
    try {
      const { data, error } = await supabase
        .rpc('get_property_amenities', { property_uuid: propertyId });

      if (error) {
        console.error('Error fetching property amenities:', error);
        return {
          success: false,
          error: error.message || 'Error al obtener las amenidades',
          data: null
        };
      }

      return {
        success: true,
        data: (data || []) as DbAmenity[],
        error: null
      };
    } catch (error) {
      console.error('Exception in getPropertyAmenities:', error);
      return {
        success: false,
        error: 'Error al obtener las amenidades',
        data: null
      };
    }
  }

  /**
   * Get all properties with filtering and pagination
   */
  async getProperties(options: PropertySearchOptions = {}): Promise<PaginatedResponse<PropertyWithAgent[]>> {
    const {
      filters = {},
      searchText = '',
      page = 1,
      limit = 20,
      orderBy = 'created_at',
      orderDirection = 'desc'
    } = options;

    try {
      console.log('🔧 PropertyService.getProperties called with filters:', JSON.stringify(filters, null, 2));
      
      let query = supabase
        .from('properties')
        .select(`
          *,
          agent:profiles!properties_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone, 
            company_name, verified_agent, rating
          )
        `, { count: 'exact' })
        .eq('status', 'active')
        .range((page - 1) * limit, page * limit - 1)
        .order(orderBy, { ascending: orderDirection === 'asc' });

      // Apply filters
      if (filters.operation_type?.length) {
        query = query.in('operation_type', filters.operation_type);
      }
      if (filters.property_type?.length) {
        query = query.in('property_type', filters.property_type);
      }
      if (filters.min_price) {
        query = query.gte('price', filters.min_price);
      }
      if (filters.max_price) {
        query = query.lte('price', filters.max_price);
      }
      if (filters.min_bedrooms) {
        query = query.gte('bedrooms', filters.min_bedrooms);
      }
      if (filters.min_bathrooms) {
        query = query.gte('bathrooms', filters.min_bathrooms);
      }
      if (filters.min_area) {
        query = query.gte('total_area_m2', filters.min_area);
      }
      if (filters.max_area) {
        query = query.lte('total_area_m2', filters.max_area);
      }
      if (filters.city) {
        query = query.eq('city', filters.city);
      }
      if (filters.neighborhood) {
        query = query.eq('neighborhood', filters.neighborhood);
      }
      if (filters.featured_only) {
        query = query.eq('featured', true);
      }
      if (filters.agent_id) {
        console.log('🔍 Applying agent_id filter:', filters.agent_id);
        query = query.eq('agent_id', filters.agent_id);
      }
      if (filters.amenities?.length) {
        query = query.contains('amenities', filters.amenities);
      }

      // Geographic bounds filter
      if (filters.bounds) {
        const { north, south, east, west } = filters.bounds;
        query = query
          .gte('latitude', south)
          .lte('latitude', north)
          .gte('longitude', west)
          .lte('longitude', east);
      }

      // Text search using search_vector
      if (searchText.trim()) {
        console.log('🔍 Applying text search:', searchText);
        query = query.textSearch('search_vector', searchText, { type: 'websearch', config: 'spanish' });
      }

      console.log('🔍 Executing query...');
      const { data, error, count } = await query;
      console.log('📊 Query result:', { 
        dataLength: data?.length || 0, 
        error: error?.message, 
        count 
      });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const propertiesWithImageUrls = data.map(p => this.transformPropertyImages(p));

      return {
        data: propertiesWithImageUrls as PropertyWithAgent[],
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
   * Get property by ID with agent details
   */
  async getPropertyById(id: string): Promise<ApiResponse<PropertyWithDetails>> {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select(`
          *,
          agent:profiles!properties_agent_id_fkey(
            id, first_name, last_name, avatar_url, phone,
            company_name, verified_agent, rating, bio,
            whatsapp_number, facebook_url, instagram_url
          ),
          favorites_count:favorites(count)
        `)
        .eq('id', id)
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      // Check if current user has favorited this property
      const user = await this.getCurrentUser();
      let is_favorited = false;
      
      if (user) {
        const { data: favoriteData } = await supabase
          .from('favorites')
          .select('id')
          .eq('user_id', user.id)
          .eq('property_id', id)
          .single();
        
        is_favorited = !!favoriteData;
      }

      const propertyWithDetails: PropertyWithDetails = {
        ...this.transformPropertyImages(data),
        favorites_count: data.favorites_count?.[0]?.count || 0,
        is_favorited
      } as PropertyWithDetails;

      // Increment view count
      if (user) {
        await this.incrementViewCount(id);
      }

      return { data: propertyWithDetails, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Create new property
   */
  async createProperty(
    propertyData: Omit<PropertyInsert, 'agent_id'>,
    images: PropertyImageUpload[] = []
  ): Promise<ApiResponse<DbProperty>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Upload images first
      const imageUrls: string[] = [];
      let mainImageUrl: string | null = null;

      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const fileName = `${user.id}-${Date.now()}-${i}.jpg`;
        const arrayBuffer = await (await fetch(image.uri)).arrayBuffer();
        
        const uploadResult = await this.uploadFile(
          'properties',
          fileName,
          new Uint8Array(arrayBuffer),
          { contentType: image.type || 'image/jpeg' }
        );

        if (uploadResult.success && uploadResult.data) {
          imageUrls.push(uploadResult.data.path);
          if (i === 0) {
            mainImageUrl = uploadResult.data.path;
          }
        }
      }

      // Create property with agent_id
      const newProperty: PropertyInsert = {
        ...propertyData,
        agent_id: user.id,
        images: imageUrls,
        main_image_url: mainImageUrl,
        published_at: new Date().toISOString()
      };

      return await this.create<DbProperty>('properties', newProperty);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Update property
   */
  async updateProperty(
    id: string, 
    propertyData: PropertyUpdate,
    newImages: PropertyImageUpload[] = []
  ): Promise<ApiResponse<DbProperty>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify ownership
      const { data: property } = await supabase
        .from('properties')
        .select('agent_id, images')
        .eq('id', id)
        .single();

      if (!property || property.agent_id !== user.id) {
        return { data: null, error: 'No autorizado para editar esta propiedad', success: false };
      }

      // Upload new images if provided
      let updateData = { ...propertyData };
      
      if (newImages.length > 0) {
        const imageUrls: string[] = [...(property.images || [])];
        
        for (let i = 0; i < newImages.length; i++) {
          const image = newImages[i];
          const fileName = `${user.id}-${Date.now()}-${i}.jpg`;
          const arrayBuffer = await (await fetch(image.uri)).arrayBuffer();
          
          const uploadResult = await this.uploadFile(
            'properties',
            fileName,
            new Uint8Array(arrayBuffer),
            { contentType: image.type || 'image/jpeg' }
          );

          if (uploadResult.success && uploadResult.data) {
            imageUrls.push(uploadResult.data.path);
          }
        }

        updateData.images = imageUrls;
        if (!updateData.main_image_url && imageUrls.length > 0) {
          updateData.main_image_url = imageUrls[0];
        }
      }

      return await this.update<DbProperty>('properties', id, updateData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Delete property
   */
  async deleteProperty(id: string): Promise<ApiResponse<void>> {
    const user = await this.getCurrentUser();
    if (!user) {
      return { data: null, error: 'Usuario no autenticado', success: false };
    }

    try {
      // Verify ownership
      const { data: property } = await supabase
        .from('properties')
        .select('agent_id')
        .eq('id', id)
        .single();

      if (!property || property.agent_id !== user.id) {
        return { data: null, error: 'No autorizado para eliminar esta propiedad', success: false };
      }

      // Soft delete by changing status
      return await this.update('properties', id, { 
        status: 'inactive',
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get properties by agent
   */
  async getPropertiesByAgent(agentId: string, options: PropertySearchOptions = {}): Promise<PaginatedResponse<DbProperty[]>> {
    return await this.list<DbProperty>('properties', {
      filters: { agent_id: agentId, status: 'active' },
      orderBy: { column: options.orderBy || 'created_at', ascending: options.orderDirection === 'asc' },
      page: options.page,
      limit: options.limit
    });
  }

  /**
   * Get featured properties
   */
  async getFeaturedProperties(limit: number = 10): Promise<ApiResponse<PropertyWithAgent[]>> {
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
        .eq('featured', true)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: data as PropertyWithAgent[], error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Get nearby properties
   */
  async getNearbyProperties(
    latitude: number, 
    longitude: number, 
    radiusKm: number = 5,
    limit: number = 20
  ): Promise<ApiResponse<PropertyWithAgent[]>> {
    try {
      // Using simple distance calculation - could be enhanced with PostGIS
      const latDiff = radiusKm / 111; // Rough conversion
      const lonDiff = radiusKm / (111 * Math.cos(latitude * Math.PI / 180));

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
        .gte('latitude', latitude - latDiff)
        .lte('latitude', latitude + latDiff)
        .gte('longitude', longitude - lonDiff)
        .lte('longitude', longitude + lonDiff)
        .limit(limit);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: data as PropertyWithAgent[], error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  /**
   * Increment view count
   */
  private async incrementViewCount(propertyId: string): Promise<void> {
    try {
      await supabase.rpc('increment_property_views', { property_id: propertyId });
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  }

  /**
   * Get property statistics for agent dashboard
   */
  async getAgentPropertyStats(agentId: string): Promise<ApiResponse<{
    total: number;
    active: number;
    sold: number;
    rented: number;
    totalViews: number;
    totalFavorites: number;
  }>> {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('status, views_count, favorites_count')
        .eq('agent_id', agentId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      const stats = data.reduce((acc, property) => {
        acc.total++;
        if (property.status === 'active') acc.active++;
        if (property.status === 'sold') acc.sold++;
        if (property.status === 'rented') acc.rented++;
        acc.totalViews += property.views_count || 0;
        acc.totalFavorites += property.favorites_count || 0;
        return acc;
      }, {
        total: 0,
        active: 0,
        sold: 0,
        rented: 0,
        totalViews: 0,
        totalFavorites: 0
      });

      return { data: stats, error: null, success: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { data: null, error: message, success: false };
    }
  }

  private transformPropertyImages<T extends { images: string[] | null, main_image_url: string | null, agent?: { avatar_url: string | null } | null }>(property: T): T {
    const transformedProperty = { ...property };

    if (transformedProperty.main_image_url) {
      transformedProperty.main_image_url = this.getPropertyImageUrl(transformedProperty.main_image_url);
    }
    if (transformedProperty.images) {
      transformedProperty.images = transformedProperty.images.map(img => this.getPropertyImageUrl(img)) as any;
    }
    if (transformedProperty.agent?.avatar_url) {
      transformedProperty.agent.avatar_url = this.getAvatarImageUrl(transformedProperty.agent.avatar_url);
    }

    return transformedProperty;
  }
  
  private getAvatarImageUrl(imagePath: string): string {
    if (!imagePath || imagePath.startsWith('http')) return imagePath;
    const { data } = supabase.storage.from('avatars').getPublicUrl(imagePath);
    return data?.publicUrl || '';
  }

  getPropertyImageUrl(imagePath: string): string {
    if (!imagePath || imagePath.startsWith('http')) return imagePath;
    const { data } = supabase.storage.from('properties').getPublicUrl(imagePath);
    return data?.publicUrl || '';
  }
}

export const propertyService = new PropertyService(); 