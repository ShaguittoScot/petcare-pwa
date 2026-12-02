export const PETCARE_ES_DICTIONARY = {
  app: {
    name: 'PetCare',
    tagline: 'Cuidado integral para tus mascotas',
    stageBadge: 'Estructura base',
  },
  nav: {
    dashboard: 'Inicio',
    pets: 'Mascotas',
    reminders: 'Calendario',
    appointments: 'Consultas',
    settings: 'Ajustes',
  },
  common: {
    placeholderNotice: 'Vista estructural preparada para su implementación en fases posteriores.',
    backToPets: 'Volver a mascotas',
  },
  pages: {
    login: { title: 'Iniciar sesión', subtitle: 'Acceso a tu cuenta de PetCare' },
    register: { title: 'Crear cuenta', subtitle: 'Registro de nuevo propietario' },
    forgotPassword: { title: 'Recuperar contraseña', subtitle: 'Restablece el acceso a tu cuenta' },
    dashboard: { title: 'Inicio', subtitle: 'Resumen general de tus mascotas' },
    petsList: { title: 'Mascotas', subtitle: 'Gestión de tus compañeros' },
    petCreate: { title: 'Nueva mascota', subtitle: 'Registro de ficha básica' },
    petDetail: { title: 'Perfil de mascota', subtitle: 'Resumen y accesos clínicos' },
    petEdit: { title: 'Editar mascota', subtitle: 'Actualización de ficha' },
    medicalHistory: { title: 'Historial médico', subtitle: 'Línea de tiempo clínica unificada' },
    vaccines: { title: 'Vacunas y desparasitación', subtitle: 'Control de biológicos y refuerzos' },
    treatments: {
      title: 'Tratamientos y medicamentos',
      subtitle: 'Seguimiento de dosis y terapias',
    },
    appointments: { title: 'Consultas veterinarias', subtitle: 'Agenda y registro de visitas' },
    feeding: { title: 'Alimentación y horarios', subtitle: 'Planes nutricionales diarios' },
    routines: { title: 'Rutinas y cuidados', subtitle: 'Paseos, higiene y hábitos' },
    weight: { title: 'Seguimiento de peso', subtitle: 'Registro y evolución histórica' },
    reminders: { title: 'Recordatorios y calendario', subtitle: 'Eventos y avisos programados' },
    settings: { title: 'Configuración', subtitle: 'Perfil del propietario y preferencias' },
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
