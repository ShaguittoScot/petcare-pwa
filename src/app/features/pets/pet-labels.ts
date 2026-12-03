import { PetSex, PetSpecies } from '../../core/models/pet.model';

export const PET_SPECIES_LABELS: Record<PetSpecies, string> = {
  dog: 'Perro',
  cat: 'Gato',
  bird: 'Ave',
  rabbit: 'Conejo',
  other: 'Otro',
};

export const PET_SEX_LABELS: Record<PetSex, string> = {
  female: 'Hembra',
  male: 'Macho',
  unknown: 'No especificado',
};
