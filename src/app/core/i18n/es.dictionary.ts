export const PETCARE_ES_DICTIONARY = {
  app: {
    name: 'PetCare',
    tagline: 'Cuidado esencial para tus mascotas',
    stageBadge: 'MVP Base',
  },
  nav: {
    home: 'Inicio',
    pets: 'Mascotas',
    health: 'Salud',
    reminders: 'Recordatorios',
    account: 'Cuenta',
  },
  common: {
    placeholderNotice: 'Vista estructural preparada para su implementación en fases posteriores.',
    backToPets: 'Volver a mascotas',
  },
  pages: {
    home: { title: 'Inicio', subtitle: 'Resumen de mascotas, salud y próximos recordatorios' },
    account: { title: 'Cuenta', subtitle: 'Perfil básico del propietario y sesión' },
    login: { title: 'Iniciar sesión', subtitle: 'Acceso a tu cuenta de PetCare' },
    register: { title: 'Crear cuenta', subtitle: 'Registro de nuevo propietario' },
    forgotPassword: { title: 'Recuperar contraseña', subtitle: 'Restablece el acceso a tu cuenta' },
    petsList: { title: 'Mis mascotas', subtitle: 'Gestión de tus compañeros y sus fichas' },
    petCreate: { title: 'Nueva mascota', subtitle: 'Registro de información general y foto' },
    petDetail: { title: 'Perfil de mascota', subtitle: 'Información general y accesos de salud' },
    petEdit: { title: 'Editar mascota', subtitle: 'Actualización de ficha general' },
    health: { title: 'Salud', subtitle: 'Vacunas, tratamientos y consultas veterinarias' },
    vaccines: { title: 'Vacunas', subtitle: 'Control de vacunación y refuerzos' },
    treatments: {
      title: 'Tratamientos y medicamentos',
      subtitle: 'Seguimiento de dosis y terapias',
    },
    consultations: {
      title: 'Historial de consultas veterinarias',
      subtitle: 'Registro y seguimiento de visitas clínicas',
    },
    reminders: {
      title: 'Recordatorios',
      subtitle: 'Pendientes y completados de vacunas, tratamientos y consultas',
    },
    feeding: { title: 'Alimentación y horarios', subtitle: 'Planes nutricionales diarios' },
    routines: { title: 'Rutinas y cuidados', subtitle: 'Paseos, higiene y hábitos' },
    weight: { title: 'Seguimiento de peso', subtitle: 'Registro y evolución histórica' },
    notFound: {
      title: 'Página no encontrada',
      subtitle: 'Error 404',
      description: 'La ruta que buscas no existe o fue movida.',
      backToDashboard: 'Volver al inicio',
    },
  },
} as const;

export type PetCareDictionary = typeof PETCARE_ES_DICTIONARY;
export type SupportedLocale = 'es';
