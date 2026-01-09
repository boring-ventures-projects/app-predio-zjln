/**
 * Constantes de texto para la aplicación
 * Centralizadas para facilitar la internacionalización y mantenimiento
 */

// Traducción de errores de Supabase Auth
export const AUTH_ERROR_TRANSLATIONS: { [key: string]: string } = {
  'User already registered': 'El usuario ya está registrado',
  'Invalid login credentials': 'Correo o contraseña incorrectos',
  'Email not confirmed': 'Debes confirmar tu correo antes de iniciar sesión',
  'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres',
  'Email is not valid': 'El correo electrónico no es válido',
  'Network error': 'Error de red. Verifica tu conexión e intenta de nuevo',
};

export const Strings = {
  app: {
    name: 'Predio',
  },
  common: {
    loading: 'Cargando datos...',
    next: 'Siguiente',
    skip: 'Saltar',
    start: 'Comenzar',
    login: 'Iniciar sesión',
    register: 'Registrarse',
    submit: 'Enviar',
    cancel: 'Cancelar',
    save: 'Guardar',
    delete: 'Eliminar',
    error: 'Error',
    success: 'Éxito',
  },
  welcome: {
    title: '¡Bienvenido a la app!',
    subtitle: 'Una app base para comenzar tu próximo proyecto móvil con Predio.',
  },
  onboarding: {
    screens: [
      {
        title: 'Personalizable y Modular',
        subtitle: 'Utiliza y adapta componentes a tus necesidades específicas.',
      },
      {
        title: 'Temas Claro y Oscuro',
        subtitle: 'Disfruta de una experiencia visual adaptada a tus preferencias.',
      },
      {
        title: 'Navegación Intuitiva',
        subtitle: 'Flujos de usuario optimizados para mejorar la experiencia.',
      },
    ],
  },
  auth: {
    welcomeTitle: "Bienvenido a Predio",
    welcomeSubtitle: "Encuentra la propiedad de tus sueños",
    login: {
      title: "Inicia sesión en tu cuenta",
      emailPlaceholder: "tu@email.com",
      passwordPlaceholder: 'Contraseña',
      forgotPassword: '¿Olvidaste tu contraseña?',
      noAccount: '¿Aún no tienes una cuenta?',
      registerAction: 'Regístrate!',
      loginButton: 'Iniciar Sesión',
    },
    register: {
      title: 'Crear una cuenta',
      emailPlaceholder: 'Correo electrónico',
      firstNamePlaceholder: 'Nombre',
      lastNamePlaceholder: 'Apellido',
      phonePlaceholder: 'Número de Teléfono',
      passwordPlaceholder: 'Contraseña (mín. 8 caracteres)',
      confirmPasswordPlaceholder: 'Confirmar contraseña',
      hasAccount: '¿Ya tienes una cuenta?',
      loginAction: 'Inicia sesión',
      registerButton: 'Registrarse',
      avatarTitle: 'Foto de perfil',
      avatarText: 'Opcional',
    },
    validation: {
      emailRequired: 'El correo es obligatorio',
      emailInvalid: 'Ingresa un correo electrónico válido',
      passwordRequired: 'La contraseña es obligatoria',
      passwordMin: 'La contraseña debe tener al menos 8 caracteres',
      firstNameRequired: 'El nombre es obligatorio',
      lastNameRequired: 'El apellido es obligatorio',
      confirmPasswordRequired: 'Confirma tu contraseña',
      passwordsNoMatch: 'Las contraseñas no coinciden',
    },
    errors: {
      loginFailed: 'Email o contraseña incorrectos',
      registerFailed: 'Error al registrar usuario',
      userAlreadyRegistered: 'El usuario ya está registrado',
      invalidCredentials: 'Correo o contraseña incorrectos',
      emailNotConfirmed: 'Debes confirmar tu correo antes de iniciar sesión',
      passwordTooShort: 'La contraseña debe tener al menos 6 caracteres',
      invalidEmail: 'El correo electrónico no es válido',
      networkError: 'Error de red. Verifica tu conexión e intenta de nuevo',
      unknown: 'Ocurrió un error. Intenta nuevamente',
    },
  },
};

// Utilidad para traducir errores de Supabase Auth a español
export function translateAuthError(errorMsg: string | undefined): string {
  if (!errorMsg) return Strings.auth.errors.unknown;
  const translations = AUTH_ERROR_TRANSLATIONS;
  // Busca traducción exacta
  if (translations[errorMsg]) return translations[errorMsg];
  // Busca por fragmento conocido
  if (errorMsg.includes('User already registered')) return translations['User already registered'];
  if (errorMsg.includes('Invalid login credentials')) return translations['Invalid login credentials'];
  if (errorMsg.includes('Email not confirmed')) return translations['Email not confirmed'];
  if (errorMsg.includes('Password should be at least 6 characters')) return translations['Password should be at least 6 characters'];
  if (errorMsg.includes('Email is not valid')) return translations['Email is not valid'];
  if (errorMsg.toLowerCase().includes('network')) return translations['Network error'];
  // Si no hay traducción, mensaje genérico
  return Strings.auth.errors.unknown;
} 