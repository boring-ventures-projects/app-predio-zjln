import { PredioIcon } from '@/components/PredioIcon';
import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import React, { forwardRef } from 'react';
import { StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native';
import { GooglePlacesAutocomplete, GooglePlacesAutocompleteRef } from 'react-native-google-places-autocomplete';

interface PlacesSearchInputProps {
  placeholder?: string;
  onPlaceSelected: (place: any, details: any) => void;
  onTextChange?: (text: string) => void;
  style?: ViewStyle;
  showFilterButton?: boolean;
  onFilterPress?: () => void;
  initialValue?: string;
}

const PlacesSearchInput = forwardRef<GooglePlacesAutocompleteRef, PlacesSearchInputProps>(
  ({ 
    placeholder = "Buscar en el mapa...", 
    onPlaceSelected, 
    onTextChange,
    style,
    showFilterButton = false,
    onFilterPress,
    initialValue = ""
  }, ref) => {
    const themeBg = useThemeColor({}, 'background');
    const themeBorder = useThemeColor({}, 'border');
    const themeText = useThemeColor({}, 'text');
    const tintColor = useThemeColor({}, 'tint');
    const inputBackground = useThemeColor({}, 'backgroundSecondary'); // #E5E5E5 en light mode, más oscuro

    return (
      <View style={[styles.container, style]}>
        <GooglePlacesAutocomplete
          ref={ref}
          placeholder={placeholder}
          predefinedPlaces={[]}
          onPress={(data, details = null) => {
            onPlaceSelected(data, details);
          }}
          query={{
            key: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
            language: 'es',
            components: 'country:bo', // Restrict to Bolivia
          }}
          fetchDetails={true}
          onFail={error => console.error('GooglePlaces error:', error)}
          onNotFound={() => console.log('No results found')}
          textInputProps={{
            placeholderTextColor: themeText + "99",
            onChangeText: onTextChange,
            defaultValue: initialValue,
            style: {
              color: themeText,
              fontSize: 15,
            },
          }}
          styles={{
            container: {
              flex: 0,
            },
            textInputContainer: {
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: inputBackground,
              borderColor: themeBorder,
              borderWidth: 1,
              borderRadius: PredioBorderRadius.md,
              paddingLeft: PredioSpacing.md,
              paddingRight: showFilterButton ? 56 : PredioSpacing.md, // Espacio para el botón
              paddingVertical: PredioSpacing.sm,
              minHeight: 48,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 2,
              elevation: 1,
            },
            textInput: {
              flex: 1,
              backgroundColor: 'transparent',
              color: themeText,
              ...Typography.body,
              paddingVertical: PredioSpacing.sm,
              marginHorizontal: PredioSpacing.sm,
              height: 40,
            },
            listView: {
              backgroundColor: themeBg,
              borderColor: themeBorder,
              borderWidth: 1,
              borderTopWidth: 0,
              borderBottomLeftRadius: 16,
              borderBottomRightRadius: 16,
              marginTop: -1,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 5,
              maxHeight: 200,
              position: 'absolute',
              top: 48,
              left: 0,
              right: 0,
              zIndex: 1000,
            },
            row: {
              backgroundColor: themeBg,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderBottomColor: themeBorder,
              borderBottomWidth: 0.5,
              flexDirection: 'row',
              alignItems: 'center',
            },
            description: {
              color: themeText,
              fontSize: 14,
              flex: 1,
            },
            separator: {
              height: 0.5,
              backgroundColor: themeBorder,
            },
            predefinedPlacesDescription: {
              color: tintColor,
              fontSize: 14,
              fontWeight: '500',
            },
          }}
          renderLeftButton={() => (
            <PredioIcon
              name="search"
              size={20}
              style={{ tintColor: themeText, marginRight: 4 }}
            />
          )}
          renderRightButton={showFilterButton ? () => (
            <TouchableOpacity
              style={[styles.filterBtn, { backgroundColor: tintColor }]}
              onPress={onFilterPress}
            >
              <PredioIcon name="filter" size={22} style={{ tintColor: 'white' }} />
            </TouchableOpacity>
          ) : undefined}
          enablePoweredByContainer={false}
          debounce={300}
          minLength={2}
          nearbyPlacesAPI="GooglePlacesSearch"
          GooglePlacesSearchQuery={{
            rankby: 'distance',
          }}
          filterReverseGeocodingByTypes={[
            'locality',
            'administrative_area_level_3',
          ]}
        />
      </View>
    );
  }
);

PlacesSearchInput.displayName = 'PlacesSearchInput';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignSelf: 'center',
  },
  filterBtn: {
    position: 'absolute',
    right: 4,
    top: '50%',
    transform: [{ translateY: -14 }], // Centrar verticalmente (mitad de minHeight)
    padding: 10,
    borderRadius: PredioBorderRadius.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PlacesSearchInput; 