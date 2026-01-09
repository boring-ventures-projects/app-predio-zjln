import { LocationCoordinates, LocationData } from '@/store/locationStore';

export type Province = {
  id: string;
  name: string;
  coordinates: LocationCoordinates;
  description?: string;
};

export interface Department extends LocationData {
  capital: string;
  provinces: Province[];
  type: 'department';
}

export const BOLIVIA_DEPARTMENTS: Department[] = [
  {
    id: "la-paz",
    name: "La Paz",
    capital: "La Paz",
    coordinates: { latitude: -16.5000, longitude: -68.1500 },
    type: 'department',
    provinces: [
      {
        id: "murillo",
        name: "Murillo",
        coordinates: { latitude: -16.5000, longitude: -68.1500 },
        description: "Capital departamental"
      },
      {
        id: "omasuyos",
        name: "Omasuyos",
        coordinates: { latitude: -16.0000, longitude: -69.0000 },
        description: "Norte del Lago Titicaca"
      },
      {
        id: "pacajes",
        name: "Pacajes",
        coordinates: { latitude: -17.0000, longitude: -69.0000 },
        description: "Suroeste del departamento"
      },
      {
        id: "camacho",
        name: "Camacho",
        coordinates: { latitude: -15.5000, longitude: -69.0000 },
        description: "Frontera con Perú"
      },
      {
        id: "munecas",
        name: "Muñecas",
        coordinates: { latitude: -15.5000, longitude: -68.5000 },
        description: "Norte del departamento"
      },
      {
        id: "larecaja",
        name: "Larecaja",
        coordinates: { latitude: -15.7500, longitude: -68.2500 },
        description: "Región de los Yungas"
      },
      {
        id: "franz-tamayo",
        name: "Franz Tamayo",
        coordinates: { latitude: -14.5000, longitude: -69.0000 },
        description: "Extremo norte"
      },
      {
        id: "ingavi",
        name: "Ingavi",
        coordinates: { latitude: -16.7500, longitude: -69.0000 },
        description: "Altiplano central"
      },
      {
        id: "los-andes",
        name: "Los Andes",
        coordinates: { latitude: -16.2500, longitude: -68.7500 },
        description: "Región del Titicaca"
      },
      {
        id: "aroma",
        name: "Aroma",
        coordinates: { latitude: -17.2500, longitude: -68.0000 },
        description: "Altiplano sur"
      },
      {
        id: "nor-yungas",
        name: "Nor Yungas",
        coordinates: { latitude: -16.0000, longitude: -67.5000 },
        description: "Yungas del norte"
      },
      {
        id: "sud-yungas",
        name: "Sud Yungas",
        coordinates: { latitude: -16.5000, longitude: -67.0000 },
        description: "Yungas del sur"
      },
      {
        id: "inquisivi",
        name: "Inquisivi",
        coordinates: { latitude: -16.8000, longitude: -67.2000 },
        description: "Valles centrales"
      },
      {
        id: "loayza",
        name: "Loayza",
        coordinates: { latitude: -17.0000, longitude: -67.5000 },
        description: "Valles del sur"
      },
      {
        id: "caranavi",
        name: "Caranavi",
        coordinates: { latitude: -15.8000, longitude: -67.5000 },
        description: "Yungas productivos"
      }
    ]
  },
  {
    id: "santa-cruz",
    name: "Santa Cruz",
    capital: "Santa Cruz de la Sierra",
    coordinates: { latitude: -17.7863, longitude: -63.1812 },
    type: 'department',
    provinces: [
      {
        id: "andres-ibanez",
        name: "Andrés Ibáñez",
        coordinates: { latitude: -17.7863, longitude: -63.1812 },
        description: "Capital departamental"
      },
      {
        id: "warnes",
        name: "Warnes",
        coordinates: { latitude: -17.5167, longitude: -63.1667 },
        description: "Norte de la capital"
      },
      {
        id: "sara",
        name: "Sara",
        coordinates: { latitude: -17.0000, longitude: -63.0000 },
        description: "Región agrícola"
      },
      {
        id: "ichilo",
        name: "Ichilo",
        coordinates: { latitude: -17.5000, longitude: -63.5000 },
        description: "Zona de colonización"
      },
      {
        id: "chiquitos",
        name: "Chiquitos",
        coordinates: { latitude: -18.0000, longitude: -61.0000 },
        description: "Oriente del departamento"
      },
      {
        id: "germán-busch",
        name: "Germán Busch",
        coordinates: { latitude: -19.0000, longitude: -58.0000 },
        description: "Frontera con Brasil"
      },
      {
        id: "ñuflo-de-chavez",
        name: "Ñuflo de Chávez",
        coordinates: { latitude: -16.5000, longitude: -62.5000 },
        description: "Norte del departamento"
      },
      {
        id: "sandoval",
        name: "Sandoval",
        coordinates: { latitude: -16.0000, longitude: -63.5000 },
        description: "Zona ganadera"
      },
      {
        id: "florida",
        name: "Florida",
        coordinates: { latitude: -18.0000, longitude: -63.5000 },
        description: "Región montañosa"
      },
      {
        id: "vallegrande",
        name: "Vallegrande",
        coordinates: { latitude: -18.5000, longitude: -64.0000 },
        description: "Ruta del Che"
      }
    ]
  },
  {
    id: "cochabamba",
    name: "Cochabamba",
    capital: "Cochabamba",
    coordinates: { latitude: -17.3895, longitude: -66.1568 },
    type: 'department',
    provinces: [
      {
        id: "cercado",
        name: "Cercado",
        coordinates: { latitude: -17.3895, longitude: -66.1568 },
        description: "Capital departamental"
      },
      {
        id: "quillacollo",
        name: "Quillacollo",
        coordinates: { latitude: -17.3919, longitude: -66.2781 },
        description: "Conurbano de Cochabamba"
      },
      {
        id: "chapare",
        name: "Chapare",
        coordinates: { latitude: -16.8000, longitude: -65.5000 },
        description: "Región tropical"
      },
      {
        id: "carrasco",
        name: "Carrasco",
        coordinates: { latitude: -17.5000, longitude: -65.0000 },
        description: "Zona de transición"
      },
      {
        id: "ayopaya",
        name: "Ayopaya",
        coordinates: { latitude: -17.0000, longitude: -66.5000 },
        description: "Región montañosa"
      },
      {
        id: "mizque",
        name: "Mizque",
        coordinates: { latitude: -17.9000, longitude: -65.3000 },
        description: "Valles mesotérmicos"
      },
      {
        id: "campero",
        name: "Campero",
        coordinates: { latitude: -18.2000, longitude: -65.2000 },
        description: "Sur del departamento"
      },
      {
        id: "bolivar",
        name: "Bolívar",
        coordinates: { latitude: -17.9500, longitude: -66.5000 },
        description: "Región agrícola"
      },
      {
        id: "tapacare",
        name: "Tapacarí",
        coordinates: { latitude: -17.5500, longitude: -66.9000 },
        description: "Altiplano cochabambino"
      },
      {
        id: "arque",
        name: "Arque",
        coordinates: { latitude: -17.7000, longitude: -66.8000 },
        description: "Región quechua"
      },
      {
        id: "capinota",
        name: "Capinota",
        coordinates: { latitude: -17.7000, longitude: -66.3000 },
        description: "Valle central"
      },
      {
        id: "esteban-arce",
        name: "Esteban Arce",
        coordinates: { latitude: -17.4500, longitude: -66.0500 },
        description: "Conurbano este"
      },
      {
        id: "punata",
        name: "Punata",
        coordinates: { latitude: -17.5500, longitude: -65.8500 },
        description: "Valle alto"
      },
      {
        id: "tiraque",
        name: "Tiraque",
        coordinates: { latitude: -17.4000, longitude: -65.7000 },
        description: "Cordillera Oriental"
      },
      {
        id: "arani",
        name: "Arani",
        coordinates: { latitude: -17.5500, longitude: -65.7500 },
        description: "Valle de Arani"
      },
      {
        id: "jordan",
        name: "Jordán",
        coordinates: { latitude: -17.3000, longitude: -65.5000 },
        description: "Región del trópico"
      }
    ]
  },
  {
    id: "sucre",
    name: "Chuquisaca",
    capital: "Sucre",
    coordinates: { latitude: -19.0333, longitude: -65.2627 },
    type: 'department',
    provinces: [
      {
        id: "oropeza",
        name: "Oropeza",
        coordinates: { latitude: -19.0333, longitude: -65.2627 },
        description: "Capital departamental"
      },
      {
        id: "yamparaez",
        name: "Yamparáez",
        coordinates: { latitude: -19.2000, longitude: -65.0000 },
        description: "Valle de Tarabuco"
      },
      {
        id: "zudañez",
        name: "Zudáñez",
        coordinates: { latitude: -18.9000, longitude: -64.7000 },
        description: "Región oriental"
      },
      {
        id: "tomina",
        name: "Tomina",
        coordinates: { latitude: -19.1500, longitude: -64.1500 },
        description: "Valles orientales"
      },
      {
        id: "hernando-siles",
        name: "Hernando Siles",
        coordinates: { latitude: -19.5000, longitude: -64.0000 },
        description: "Región chaqueña"
      },
      {
        id: "belisario-boeto",
        name: "Belisario Boeto",
        coordinates: { latitude: -19.8000, longitude: -64.5000 },
        description: "Sur del departamento"
      },
      {
        id: "jaime-zudañez",
        name: "Jaime Zudáñez",
        coordinates: { latitude: -19.4000, longitude: -65.1000 },
        description: "Valles centrales"
      },
      {
        id: "nor-cinti",
        name: "Nor Cinti",
        coordinates: { latitude: -20.5000, longitude: -65.2000 },
        description: "Región vinícola norte"
      },
      {
        id: "sud-cinti",
        name: "Sud Cinti",
        coordinates: { latitude: -21.0000, longitude: -65.0000 },
        description: "Región vinícola sur"
      },
      {
        id: "azurduy",
        name: "Azurduy",
        coordinates: { latitude: -20.5000, longitude: -64.3000 },
        description: "Serranías del sur"
      }
    ]
  },
  {
    id: "oruro",
    name: "Oruro",
    capital: "Oruro",
    coordinates: { latitude: -17.9667, longitude: -67.1167 },
    type: 'department',
    provinces: [
      {
        id: "cercado-oruro",
        name: "Cercado",
        coordinates: { latitude: -17.9667, longitude: -67.1167 },
        description: "Capital departamental"
      },
      {
        id: "nor-carangas",
        name: "Nor Carangas",
        coordinates: { latitude: -18.5000, longitude: -68.0000 },
        description: "Norte de Carangas"
      },
      {
        id: "sud-carangas",
        name: "Sud Carangas",
        coordinates: { latitude: -19.0000, longitude: -68.2000 },
        description: "Sur de Carangas"
      },
      {
        id: "carangas",
        name: "Carangas",
        coordinates: { latitude: -18.7000, longitude: -68.5000 },
        description: "Región occidental"
      },
      {
        id: "litoral",
        name: "Litoral",
        coordinates: { latitude: -19.5000, longitude: -68.5000 },
        description: "Frontera con Chile"
      },
      {
        id: "poopo",
        name: "Poopó",
        coordinates: { latitude: -18.3000, longitude: -67.0000 },
        description: "Lago Poopó"
      },
      {
        id: "pantaleón-dalence",
        name: "Pantaleón Dalence",
        coordinates: { latitude: -18.0000, longitude: -66.5000 },
        description: "Este del departamento"
      },
      {
        id: "ladislao-cabrera",
        name: "Ladislao Cabrera",
        coordinates: { latitude: -19.2000, longitude: -67.5000 },
        description: "Sur del departamento"
      },
      {
        id: "avaroa",
        name: "Avaroa",
        coordinates: { latitude: -18.7000, longitude: -67.5000 },
        description: "Región central"
      },
      {
        id: "atahualpa",
        name: "Atahualpa",
        coordinates: { latitude: -18.9000, longitude: -67.0000 },
        description: "Sudeste del departamento"
      },
      {
        id: "saucarí",
        name: "Saucarí",
        coordinates: { latitude: -18.1000, longitude: -67.3000 },
        description: "Región minera"
      },
      {
        id: "san-pedro-de-totora",
        name: "San Pedro de Totora",
        coordinates: { latitude: -18.6000, longitude: -66.8000 },
        description: "Valle de Totora"
      },
      {
        id: "sebastián-pagador",
        name: "Sebastián Pagador",
        coordinates: { latitude: -19.0000, longitude: -66.5000 },
        description: "Frontera con Potosí"
      },
      {
        id: "mejillones",
        name: "Mejillones",
        coordinates: { latitude: -19.3000, longitude: -68.0000 },
        description: "Región salitrera"
      },
      {
        id: "nor-lípez",
        name: "Nor Lípez",
        coordinates: { latitude: -21.5000, longitude: -67.5000 },
        description: "Región del salar"
      }
    ]
  },
  {
    id: "potosi",
    name: "Potosí",
    capital: "Potosí",
    coordinates: { latitude: -19.5836, longitude: -65.7531 },
    type: 'department',
    provinces: [
      {
        id: "tomas-frias",
        name: "Tomás Frías",
        coordinates: { latitude: -19.5836, longitude: -65.7531 },
        description: "Capital departamental"
      },
      {
        id: "rafael-bustillo",
        name: "Rafael Bustillo",
        coordinates: { latitude: -19.0000, longitude: -66.0000 },
        description: "Norte del departamento"
      },
      {
        id: "cornelio-saavedra",
        name: "Cornelio Saavedra",
        coordinates: { latitude: -18.5000, longitude: -65.5000 },
        description: "Región de Chayanta"
      },
      {
        id: "charcas",
        name: "Charcas",
        coordinates: { latitude: -18.7000, longitude: -65.8000 },
        description: "Altiplano potosino"
      },
      {
        id: "chayanta",
        name: "Chayanta",
        coordinates: { latitude: -18.5000, longitude: -65.7000 },
        description: "Región minera"
      },
      {
        id: "linares",
        name: "Linares",
        coordinates: { latitude: -19.3000, longitude: -65.4000 },
        description: "Este de la capital"
      },
      {
        id: "alonso-de-ibañez",
        name: "Alonso de Ibáñez",
        coordinates: { latitude: -19.1000, longitude: -65.2000 },
        description: "Región oriental"
      },
      {
        id: "nor-chichas",
        name: "Nor Chichas",
        coordinates: { latitude: -20.5000, longitude: -65.8000 },
        description: "Norte de Chichas"
      },
      {
        id: "sud-chichas",
        name: "Sud Chichas",
        coordinates: { latitude: -21.0000, longitude: -66.0000 },
        description: "Sur de Chichas"
      },
      {
        id: "jose-maría-linares",
        name: "José María Linares",
        coordinates: { latitude: -21.5000, longitude: -65.2000 },
        description: "Frontera con Argentina"
      },
      {
        id: "antonio-quijarro",
        name: "Antonio Quijarro",
        coordinates: { latitude: -20.0000, longitude: -66.5000 },
        description: "Región del Salar de Uyuni"
      },
      {
        id: "sur-lípez",
        name: "Sur Lípez",
        coordinates: { latitude: -22.0000, longitude: -67.5000 },
        description: "Extremo sur"
      },
      {
        id: "daniel-campos",
        name: "Daniel Campos",
        coordinates: { latitude: -20.5000, longitude: -67.5000 },
        description: "Salar de Uyuni"
      },
      {
        id: "modesto-omiste",
        name: "Modesto Omiste",
        coordinates: { latitude: -20.8000, longitude: -65.5000 },
        description: "Valle de Villazón"
      },
      {
        id: "enrique-baldivieso",
        name: "Enrique Baldivieso",
        coordinates: { latitude: -20.3000, longitude: -65.0000 },
        description: "Región de San Agustín"
      },
      {
        id: "general-bilbao",
        name: "General Bilbao",
        coordinates: { latitude: -19.8000, longitude: -65.1000 },
        description: "Valle de Cinti"
      }
    ]
  },
  {
    id: "tarija",
    name: "Tarija",
    capital: "Tarija",
    coordinates: { latitude: -21.5355, longitude: -64.7296 },
    type: 'department',
    provinces: [
      {
        id: "cercado-tarija",
        name: "Cercado",
        coordinates: { latitude: -21.5355, longitude: -64.7296 },
        description: "Capital departamental"
      },
      {
        id: "arce",
        name: "Arce",
        coordinates: { latitude: -21.7000, longitude: -64.3000 },
        description: "Valle de Padcaya"
      },
      {
        id: "grand-chaco",
        name: "Gran Chaco",
        coordinates: { latitude: -21.0000, longitude: -63.5000 },
        description: "Región chaqueña"
      },
      {
        id: "avilés",
        name: "Avilés",
        coordinates: { latitude: -21.8000, longitude: -64.5000 },
        description: "Frontera con Argentina"
      },
      {
        id: "méndez",
        name: "Méndez",
        coordinates: { latitude: -21.3000, longitude: -64.5000 },
        description: "Valle Central de Tarija"
      },
      {
        id: "o'connor",
        name: "O'Connor",
        coordinates: { latitude: -21.7000, longitude: -64.0000 },
        description: "Región oriental"
      }
    ]
  },
  {
    id: "beni",
    name: "Beni",
    capital: "Trinidad",
    coordinates: { latitude: -14.8333, longitude: -64.9000 },
    type: 'department',
    provinces: [
      {
        id: "cercado-beni",
        name: "Cercado",
        coordinates: { latitude: -14.8333, longitude: -64.9000 },
        description: "Capital departamental"
      },
      {
        id: "vaca-díez",
        name: "Vaca Díez",
        coordinates: { latitude: -11.0000, longitude: -66.0000 },
        description: "Norte del departamento"
      },
      {
        id: "josé-ballivián",
        name: "José Ballivián",
        coordinates: { latitude: -14.5000, longitude: -67.0000 },
        description: "Región de Reyes"
      },
      {
        id: "yacuma",
        name: "Yacuma",
        coordinates: { latitude: -15.0000, longitude: -66.5000 },
        description: "Región ganadera"
      },
      {
        id: "moxos",
        name: "Moxos",
        coordinates: { latitude: -15.0000, longitude: -65.5000 },
        description: "Llanos de Moxos"
      },
      {
        id: "mamoré",
        name: "Mamoré",
        coordinates: { latitude: -13.0000, longitude: -65.0000 },
        description: "Río Mamoré"
      },
      {
        id: "iténez",
        name: "Iténez",
        coordinates: { latitude: -13.0000, longitude: -64.0000 },
        description: "Frontera con Brasil"
      },
      {
        id: "marbán",
        name: "Marbán",
        coordinates: { latitude: -15.5000, longitude: -64.5000 },
        description: "Sud del departamento"
      }
    ]
  },
  {
    id: "pando",
    name: "Pando",
    capital: "Cobija",
    coordinates: { latitude: -11.0267, longitude: -68.7692 },
    type: 'department',
    provinces: [
      {
        id: "nicolas-suarez",
        name: "Nicolás Suárez",
        coordinates: { latitude: -11.0267, longitude: -68.7692 },
        description: "Capital departamental"
      },
      {
        id: "manuripi",
        name: "Manuripi",
        coordinates: { latitude: -12.0000, longitude: -68.0000 },
        description: "Región amazónica"
      },
      {
        id: "federico-román",
        name: "Federico Román",
        coordinates: { latitude: -11.5000, longitude: -69.0000 },
        description: "Frontera con Perú"
      },
      {
        id: "madre-de-dios",
        name: "Madre de Dios",
        coordinates: { latitude: -12.5000, longitude: -68.5000 },
        description: "Región del Madre de Dios"
      },
      {
        id: "abuná",
        name: "Abuná",
        coordinates: { latitude: -11.0000, longitude: -67.5000 },
        description: "Frontera con Brasil"
      }
    ]
  }
];

// Función helper para obtener todas las ubicaciones (departamentos + provincias)
export const getAllLocations = (): Array<{
  id: string;
  name: string;
  type: 'department' | 'province';
  department?: string;
  coordinates: LocationCoordinates;
  description?: string;
}> => {
  const locations: Array<{
    id: string;
    name: string;
    type: 'department' | 'province';
    department?: string;
    coordinates: LocationCoordinates;
    description?: string;
  }> = [];

  BOLIVIA_DEPARTMENTS.forEach(department => {
    // Agregar departamento
    locations.push({
      id: department.id,
      name: department.name,
      type: 'department',
      coordinates: department.coordinates,
      description: `Capital: ${department.capital}`
    });

    // Agregar provincias
    department.provinces.forEach(province => {
      locations.push({
        id: province.id,
        name: province.name,
        type: 'province',
        department: department.name,
        coordinates: province.coordinates,
        description: province.description
      });
    });
  });

  return locations;
};

// Función helper para buscar ubicación por ID
export const getLocationById = (id: string) => {
  const allLocations = getAllLocations();
  return allLocations.find(location => location.id === id);
};

// Función helper para obtener provincias de un departamento
export const getProvincesByDepartment = (departmentId: string): Province[] => {
  const department = BOLIVIA_DEPARTMENTS.find(dept => dept.id === departmentId);
  return department?.provinces || [];
};

// Función helper para obtener departamento por nombre
export const getDepartmentByName = (name: string) => {
  return BOLIVIA_DEPARTMENTS.find(dept => 
    dept.name.toLowerCase().includes(name.toLowerCase())
  ) || null;
};

// Ubicaciones principales para mostrar por defecto
export function getMainLocations(): LocationData[] {
  return [
    {
      id: 'la-paz',
      name: 'La Paz',
      coordinates: { latitude: -16.5000, longitude: -68.1500 },
      type: 'department',
    },
    {
      id: 'santa-cruz',
      name: 'Santa Cruz',
      coordinates: { latitude: -17.7863, longitude: -63.1812 },
      type: 'department',
    },
    {
      id: 'cochabamba',
      name: 'Cochabamba',
      coordinates: { latitude: -17.3895, longitude: -66.1568 },
      type: 'department',
    },
  ];
}

export function getDepartmentById(departmentId: string): Department | undefined {
  return BOLIVIA_DEPARTMENTS.find((dept) => dept.id === departmentId);
}

export function getCapitalByDepartment(departmentId: string): string | undefined {
  const department = getDepartmentById(departmentId);
  return department?.capital;
} 