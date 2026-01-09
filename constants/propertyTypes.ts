export const PROPERTY_TYPES = {
  venta: [
    { value: 'casa', label: 'Casa', icon: 'home' },
    { value: 'departamento', label: 'Departamento', icon: 'apartment' },
    { value: 'oficina', label: 'Oficina', icon: 'office' },
    { value: 'local', label: 'Local Comercial', icon: 'commercial' },
    { value: 'terreno', label: 'Lote de Terreno', icon: 'land' },
    { value: 'proyecto', label: 'Preventa/Proyecto', icon: 'commercial' },
    { value: 'galpon', label: 'Galpón', icon: 'warehouse' },
    { value: 'agricola', label: 'Rural (Propiedad agrícola)', icon: 'rural' },
  ],
  alquiler: [
    { value: 'casa', label: 'Casa', icon: 'home' },
    { value: 'departamento', label: 'Departamento', icon: 'apartment' },
    { value: 'oficina', label: 'Oficina', icon: 'office' },
    { value: 'local', label: 'Local Comercial', icon: 'commercial' },
    { value: 'industrial', label: 'Industrial', icon: 'industrial' },
  ],
  anticretico: [
    { value: 'casa', label: 'Casa', icon: 'home' },
    { value: 'departamento', label: 'Departamento', icon: 'apartment' },
    { value: 'oficina', label: 'Oficina', icon: 'office' },
    { value: 'local', label: 'Local Comercial', icon: 'commercial' },
  ],
} as const;

type VentaTypes = (typeof PROPERTY_TYPES)['venta'][number]['value'];
type AlquilerTypes = (typeof PROPERTY_TYPES)['alquiler'][number]['value'];
type AnticreticoTypes = (typeof PROPERTY_TYPES)['anticretico'][number]['value'];

export type PropertyTypeValue = VentaTypes | AlquilerTypes | AnticreticoTypes;

const allTypes = [
  ...PROPERTY_TYPES.venta,
  ...PROPERTY_TYPES.alquiler,
  ...PROPERTY_TYPES.anticretico,
];

export const ALL_PROPERTY_TYPES_FOR_FILTER = [
  ...new Map(allTypes.map((item) => [item.value, item])).values(),
]; 