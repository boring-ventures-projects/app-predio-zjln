import { PredioBorderRadius, PredioSpacing } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useThemeColor } from '@/hooks/useThemeColor';
import { Ionicons } from '@expo/vector-icons';
import { FormikProps } from 'formik';
import React, { useState } from 'react';
import {
  KeyboardTypeOptions,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';

export interface FormFieldProps extends TextInputProps {
  label: string;
  formikKey: string;
  formikProps: FormikProps<any>;
  leftIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  required?: boolean;
  multiline?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  formikKey,
  formikProps,
  leftIcon,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  required = false,
  multiline = false,
  ...props
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  const textColor = useThemeColor({}, 'text');
  const placeholderColor = useThemeColor({}, 'textSecondary');
  const inputBackground = useThemeColor({}, 'background');
  const borderColor = useThemeColor({}, 'border');
  const errorColor = useThemeColor({}, 'error');
  const primaryColor = useThemeColor({}, 'tint');
  
  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };
  
  const handleFocus = () => {
    setIsFocused(true);
  };
  
  const handleBlur = (e: any) => {
    setIsFocused(false);
    formikProps.handleBlur(formikKey)(e);
  };
  
  const error = formikProps.touched[formikKey] && formikProps.errors[formikKey];
  
  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: textColor }]}>
        {label}{required && <Text style={{ color: errorColor }}> *</Text>}
      </Text>
      
      <View 
        style={[
          styles.inputContainer,
          { 
            backgroundColor: inputBackground,
            borderColor: error ? errorColor : (isFocused ? primaryColor : borderColor),
            borderWidth: error || isFocused ? 1 : 0.5,
            minHeight: multiline ? 120 : 48,
            alignItems: multiline ? 'flex-start' : 'center',
          }
        ]}
      >
        {leftIcon && <View style={styles.iconContainer}>{leftIcon}</View>}
        
        <TextInput
          style={[
            styles.input, 
            {
              color: textColor,
              marginLeft: leftIcon ? 0 : PredioSpacing.md,
              textAlignVertical: multiline ? 'top' : 'center',
              paddingTop: multiline ? PredioSpacing.md : 0,
              marginBottom: -PredioSpacing.md
            }
          ]}
          placeholder={props.placeholder}
          placeholderTextColor={placeholderColor}
          value={formikProps.values[formikKey]}
          onChangeText={formikProps.handleChange(formikKey)}
          onBlur={handleBlur}
          onFocus={handleFocus}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          {...props}
        />
        
        {secureTextEntry && (
          <TouchableOpacity 
            style={styles.visibilityToggle} 
            onPress={togglePasswordVisibility}
          >
            <Ionicons 
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'} 
              size={22} 
              color={placeholderColor}
            />
          </TouchableOpacity>
        )}
      </View>
      
      {error && (
        <Text style={[styles.errorText, { color: errorColor }]}>
          {formikProps.errors[formikKey]?.toString()}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: PredioSpacing.lg,
    width: '100%',
    maxHeight: 100,
  },
  label: {
    ...Typography.caption,
    marginBottom: PredioSpacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    borderRadius: PredioBorderRadius.sm,
    overflow: 'hidden',
  },
  iconContainer: {
    paddingHorizontal: PredioSpacing.md,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    ...Typography.body,
    paddingHorizontal: PredioSpacing.md,
    backgroundColor: 'transparent',
  },
  visibilityToggle: {
    paddingHorizontal: PredioSpacing.md,
    height: '100%',
    justifyContent: 'center',
  },
  errorText: {
    ...Typography.tabLabel,
    marginTop: PredioSpacing.xs,
  },
}); 