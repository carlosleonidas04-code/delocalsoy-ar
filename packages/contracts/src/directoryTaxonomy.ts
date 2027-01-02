/**
 * packages/contracts/src/directoryTaxonomy.ts
 * -----------------------------------------------------------------------------
 * DELocalSoy.AR — Taxonomía Canónica de Directorio Territorial
 * Serie Contracts NCAP-R2 · Comercios, Espacios Públicos y Productores
 * -----------------------------------------------------------------------------
 */

import { z } from 'zod';

export const RamaTaxonomicaSchema = z.enum([
  'ALIMENTOS_Y_BEBIDAS_LOCALES',
  'ARTESANIAS_Y_MANUFACTURA',
  'SERVICIOS_PROFESIONALES_Y_OFICIOS',
  'TURISMO_Y_PATRIMONIO',
  'ESPACIOS_PUBLICOS_Y_RECREACION',
  'SALUD_Y_BIENESTAR_COMUNITARIO',
  'EDUCACION_Y_CULTURA'
]);
export type RamaTaxonomica = z.infer<typeof RamaTaxonomicaSchema>;

export const CategoriaDirectorioItemSchema = z.object({
  idCategoria: z.string(),
  rama: RamaTaxonomicaSchema,
  nombre: z.string(),
  descripcion: z.string(),
  icono: z.string().optional(),
  permiteVentaDirecta: z.boolean().default(false),
  subcategorias: z.array(z.string()).default([]),
});
export type CategoriaDirectorioItem = z.infer<typeof CategoriaDirectorioItemSchema>;

export const TAXONOMIA_CANONICA_DELOCALSOY: CategoriaDirectorioItem[] = [
  {
    idCategoria: 'cat-almacen-barrial',
    rama: 'ALIMENTOS_Y_BEBIDAS_LOCALES',
    nombre: 'Almacén Barrial & Despensa de Proximidad',
    descripcion: 'Puntos de abastecimiento de alimentos secos, frescos y productos regionales en el barrio',
    icono: 'Store',
    permiteVentaDirecta: true,
    subcategorias: ['Almacén', 'Fiambrería', 'Verdulería de cercanía', 'Panadería artesanal']
  },
  {
    idCategoria: 'cat-gastronomia-regional',
    rama: 'ALIMENTOS_Y_BEBIDAS_LOCALES',
    nombre: 'Gastronomía Sanjuanina & Puntos de Encuentro',
    descripcion: 'Empanadas sanjuaninas, semitas caseras, dulces de membrillo y gastronomía tradicional',
    icono: 'Utensils',
    permiteVentaDirecta: true,
    subcategorias: ['Rotisería barrial', 'Comedor tradicional', 'Puesto de feria']
  },
  {
    idCategoria: 'cat-espacio-civico',
    rama: 'ESPACIOS_PUBLICOS_Y_RECREACION',
    nombre: 'Plazas, Parques y Ejes Peatonales',
    descripcion: 'Espacios de encuentro cívico, esparcimiento verde y articulación barrial',
    icono: 'Trees',
    permiteVentaDirecta: false,
    subcategorias: ['Plaza departamental', 'Parque urbano', 'Paseo peatonal', 'Corredor verde']
  },
  {
    idCategoria: 'cat-taller-oficio',
    rama: 'SERVICIOS_PROFESIONALES_Y_OFICIOS',
    nombre: 'Talleres de Oficios y Reparación',
    descripcion: 'Herrería, zapatería, carpintería, mecánica y oficios tradicionales sanjuaninos',
    icono: 'Wrench',
    permiteVentaDirecta: true,
    subcategorias: ['Reparación', 'Oficio tradicional', 'Taller mecánico']
  }
];

/* =============================================================================
 * SECCION CANON — RATIFICADA POR LA DH (2026-10-17, traza #243 issuecomment-6242652540)
 * =============================================================================
 * Canon de rubros del Mercado de Proximidad = 11 categorias del fixture
 * apps/web/src/data/capitalTerritoryData.ts (DIRECTORY_CATEGORIES_CATALOG, lote 3A,
 * acreditado en esta rama). Contenido transcrito VERBATIM del fixture (R1: nada
 * derivado). La TAXONOMIA_CANONICA_DELOCALSOY de 4 categorias de agent.google (arriba)
 * queda como subconjunto legado a armonizar via MAPEO_CATEGORIAS_AGENT_GOOGLE_A_CANON.
 * ============================================================================= */

/** Subcategoria de directorio — forma exacta del fixture lote 3A (tipos que consume
 *  apps/web/src/data/capitalTerritoryData.ts desde '@delocalsoy/contracts'). */
export const DirectorySubcategorySchema = z.object({
  code: z.string(),
  name: z.string(),
  description: z.string(),
  isActive: z.boolean(),
  requiredAttributes: z.array(z.string()),
  optionalAttributes: z.array(z.string()),
  synonyms: z.array(z.string()),
}).strict();
export type DirectorySubcategory = z.infer<typeof DirectorySubcategorySchema>;

export const DirectoryCategorySchema = z.object({
  code: z.string(),
  name: z.string(),
  description: z.string(),
  isActive: z.boolean(),
  subcategories: z.array(DirectorySubcategorySchema),
}).strict();
export type DirectoryCategory = z.infer<typeof DirectoryCategorySchema>;

const adentro = (code: string, name: string, synonyms: string, requiredAttributes = ['service_mode'], optionalAttributes: string[] = []): DirectorySubcategory => ({
  code,
  name,
  description: name,
  isActive: true,
  requiredAttributes,
  optionalAttributes,
  synonyms: synonyms.split(', '),
});

/**
 * Los 11 rubros y los de adentro, con los nombres de la ficha aprobada «Los rubros»
 * (docs/pantallas/FICHAS_PANTALLAS_MERCADO.md; 5.10, parte A). Un código que ya se usó
 * no se cambia ni se borra. Los sinónimos son otras formas de nombrar el rubro: los usa
 * el buscador. No van productos, porque «pan» traería todo lo de cada panadería.
 */
export const TAXONOMIA_DIRECTORIO_CANONICA: DirectoryCategory[] = [
  {
    code: 'food_drink',
    name: 'Alimentación y bebidas',
    description: 'Comercios de proximidad, panaderías, cafeterías, viandas y gastronomía local.',
    isActive: true,
    subcategories: [
      adentro('food_drink.grocery', 'Almacén y alimentos', 'despensa, almacén, minimercado, autoservicio, dietética', ['service_mode', 'coverage_area'], ['payment_methods']),
      adentro('food_drink.cafe', 'Cafetería', 'café, coffee shop, confitería', ['service_mode', 'schedule'], ['accessibility', 'payment_methods']),
      adentro('food_drink.butcher', 'Carnicería, fiambrería y granja', 'carnicero, pollería, pescadería, huevería'),
      adentro('food_drink.regional', 'Gastronomía regional', 'comida regional, comida típica, empanadas'),
      adentro('food_drink.ice_cream', 'Heladería', 'helados, heladero'),
      adentro('food_drink.kiosk', 'Kiosco y despensa', 'quiosco, maxikiosco, golosinas'),
      adentro('food_drink.bakery', 'Panadería y elaborados', 'panadero, panificadora, panificación, pastelería, repostería'),
      adentro('food_drink.restaurant', 'Restaurante', 'restorán, comedor, bistró, parrilla, pizzería', ['service_mode', 'schedule'], ['accessibility']),
      adentro('food_drink.takeaway', 'Rotisería y viandas', 'comida para llevar, casa de comidas, sandwichería'),
      adentro('food_drink.greengrocer', 'Verdulería y agroecología', 'verdulero, frutería, huerta'),
      adentro('food_drink.wine', 'Vinos y otras bebidas', 'vinoteca, bodega, cervecería'),
    ],
  },
  {
    code: 'retail',
    name: 'Comercio',
    description: 'Librerías, indumentaria, ferreterías y artículos para el hogar.',
    isActive: true,
    subcategories: [
      adentro('retail.hardware', 'Ferretería, electricidad y bazar', 'ferretero, herramientas, bulonería, casa de electricidad'),
      adentro('retail.clothing', 'Indumentaria, calzado y arreglos', 'ropa, tienda, zapatería, zapatillas, mercería'),
      adentro('retail.toys_gifts', 'Juguetería y regalos', 'juguetes, regalería, cotillón'),
      adentro('retail.books', 'Librería y papelería', 'librería, fotocopias, útiles', ['service_mode'], ['payment_methods']),
      adentro('retail.cleaning', 'Limpieza suelta e higiene', 'artículos de limpieza, perfumería'),
      adentro('retail.building_materials', 'Materiales de construcción', 'corralón, pinturería, sanitarios'),
      adentro('retail.home_goods', 'Muebles y artículos del hogar', 'mueblería, electrodomésticos, colchonería'),
      adentro('retail.spare_parts', 'Repuestos', 'casa de repuestos, autopartes, baterías'),
      adentro('retail.pets_feed', 'Veterinaria, forrajería y mascotas', 'veterinario, forraje, alimento balanceado'),
    ],
  },
  {
    code: 'professional_services',
    name: 'Servicios profesionales',
    description: 'Estudios de arquitectura, ingeniería, diseño, abogacía y contabilidad.',
    isActive: true,
    subcategories: [
      adentro('professional_services.legal', 'Abogacía', 'abogado, abogada, estudio jurídico'),
      adentro('professional_services.architecture', 'Arquitectura y planos', 'arquitecto, arquitecta, maestro mayor de obras'),
      adentro('professional_services.computing', 'Computación y páginas web', 'informática, programación, técnico en computación'),
      adentro('professional_services.accounting', 'Contaduría y trámites', 'contador, contadora, gestoría, gestor'),
      adentro('professional_services.photography', 'Fotografía', 'fotógrafo, fotógrafa, fotos'),
      adentro('professional_services.printing_design', 'Imprenta y diseño', 'gráfica, diseñador, cartelería'),
      adentro('professional_services.engineering', 'Ingeniería y cálculo', 'estudio técnico, ingenieros', ['service_mode'], ['audience']),
    ],
  },
  {
    code: 'home_technical',
    name: 'Hogar y servicios técnicos',
    description: 'Electricistas, plomeros, refrigeración, mantenimiento y carpintería.',
    isActive: true,
    subcategories: [
      adentro('home_technical.hvac', 'Aire y calefacción', 'aire acondicionado, refrigeración, calefactor'),
      adentro('home_technical.masonry_painting', 'Albañilería y pintura', 'albañil, pintor, durlock, revoque'),
      adentro('home_technical.bike_phone_repair', 'Bicicletería, telefonía y reparaciones', 'bicicletero, arreglo de celulares, service'),
      adentro('home_technical.carpentry_metalwork', 'Carpintería y herrería', 'carpintero, herrero, soldador'),
      adentro('home_technical.electrician', 'Electricidad', 'electricista, técnico matriculado', ['service_mode', 'coverage_area'], ['schedule']),
      adentro('home_technical.moving', 'Fletes y mudanzas', 'fletero, flete, transporte'),
      adentro('home_technical.gas_plumbing', 'Gas y plomería', 'gasista, plomero'),
      adentro('home_technical.gardening', 'Jardinería y riego', 'jardinero, poda, parquero'),
      adentro('home_technical.house_cleaning', 'Limpieza', 'limpieza de casas, limpieza de oficinas'),
      adentro('home_technical.mechanics', 'Mecánica y gomería', 'mecánico, taller mecánico, gomero, chapista'),
    ],
  },
  {
    code: 'health_wellness',
    name: 'Salud y bienestar',
    description: 'Kinesiología, nutrición, psicología, ópticas y actividad física.',
    isActive: true,
    subcategories: [
      adentro('health_wellness.beauty', 'Estética y masajes', 'manicura, masajista, depilación'),
      adentro('health_wellness.pharmacy', 'Farmacia y salud', 'farmacéutico, remedios, herboristería'),
      adentro('health_wellness.physio', 'Kinesiología y rehabilitación', 'kinesiólogo, fisioterapia', ['service_mode', 'schedule'], ['accessibility']),
      adentro('health_wellness.optics_orthopedics', 'Óptica y ortopedia', 'anteojos, lentes'),
      adentro('health_wellness.hairdresser', 'Peluquería y barbería', 'peluquero, peluquera, barbero, corte de pelo'),
    ],
  },
  {
    code: 'education_training',
    name: 'Educación y formación',
    description: 'Academias de idiomas, tutorías, talleres artísticos y centros universitarios.',
    isActive: true,
    subcategories: [
      adentro('education_training.tutoring', 'Apoyo escolar', 'maestra particular, profesor particular, clases particulares'),
      adentro('education_training.university', 'Centros universitarios e institutos', 'universidad, facultad, instituto', ['service_mode'], ['audience', 'accessibility']),
      adentro('education_training.courses', 'Cursos y talleres', 'curso, capacitación, academia'),
      adentro('education_training.languages', 'Idiomas', 'inglés, portugués, italiano'),
    ],
  },
  {
    code: 'culture_leisure',
    name: 'Cultura, arte y recreación',
    description: 'Teatros, museos, salas de ensayo, galerías y centros comunitarios.',
    isActive: true,
    subcategories: [
      adentro('culture_leisure.tours', 'Excursiones y guías de turismo', 'guía, paseo, excursión, turismo'),
      adentro('culture_leisure.events', 'Fiestas y eventos', 'animación, catering, sonido'),
      adentro('culture_leisure.sports', 'Gimnasio y deporte', 'gimnasio, yoga, entrenador'),
      adentro('culture_leisure.music_dance', 'Música y baile', 'músico, danza, folklore, guitarra'),
      adentro('culture_leisure.theater', 'Teatros y auditorios', 'teatro, auditorio', ['service_mode', 'schedule'], ['accessibility']),
    ],
  },
  {
    code: 'local_production',
    name: 'Producción y emprendimientos',
    description: 'Artesanías, cerámica, elaboración de conservas, software y manufactura.',
    isActive: true,
    subcategories: [
      adentro('local_production.crafts', 'Artesanías y cerámica cuyana', 'artesanía, artesano, cerámica', ['local_origin', 'service_mode'], ['trust_level']),
      adentro('local_production.sewing', 'Costura y tejido', 'costurera, modista, tejedora, ruedos'),
      adentro('local_production.preserves', 'Dulces, conservas y aceites', 'dulce casero, conserva, aceite de oliva, miel'),
      adentro('local_production.farm_produce', 'Fruta y verdura de la finca', 'finca, chacra, productor'),
      adentro('local_production.custom_furniture', 'Muebles a medida', 'mueblero, ebanista'),
      adentro('local_production.nursery', 'Semillas y vivero', 'vivero, plantas, plantines'),
    ],
  },
  {
    code: 'social_economy',
    name: 'Economía social y solidaria',
    description: 'Cooperativas de trabajo, ferias populares, mutuales y reciclaje.',
    isActive: true,
    subcategories: [
      adentro('social_economy.textile_coop', 'Cooperativa textil y lanas', 'hilandería, lana, telar'),
      adentro('social_economy.coop', 'Cooperativas de trabajo y servicios', 'cooperativa, asociación, mutual', ['service_mode'], ['trust_level']),
      adentro('social_economy.fairs', 'Ferias y productores asociados', 'feria, feriante'),
      adentro('social_economy.recycling', 'Recuperación y reciclado', 'reciclaje, cartonero, recuperador'),
    ],
  },
  {
    code: 'spaces_rentals',
    name: 'Espacios y alquileres',
    description: 'Salones para talleres, coworking, cocinas compartidas y depósitos.',
    isActive: true,
    subcategories: [
      adentro('spaces_rentals.courts', 'Canchas', 'cancha de fútbol, pádel, tenis'),
      adentro('spaces_rentals.tools', 'Herramientas y equipos', 'alquiler de herramientas, hormigonera, andamios'),
      adentro('spaces_rentals.party_halls', 'Salones de fiesta', 'salón de eventos, quincho, pelotero'),
      adentro('spaces_rentals.cowork', 'Salones y espacios de trabajo compartidos', 'coworking, sala de reuniones', ['service_mode', 'schedule'], ['accessibility']),
    ],
  },
  {
    code: 'institutions_organizations',
    name: 'Instituciones y organizaciones',
    description: 'Municipios, uniones vecinales, clubes y bibliotecas populares.',
    isActive: true,
    subcategories: [
      adentro('institutions_organizations.libraries', 'Bibliotecas populares', 'biblioteca'),
      adentro('institutions_organizations.civic', 'Centros vecinales y cívicos', 'centro comunitario, centro vecinal', ['service_mode'], ['accessibility']),
      adentro('institutions_organizations.clubs', 'Clubes y uniones vecinales', 'club, unión vecinal'),
    ],
  },
];

/** Mapping legado agent.google (4 categorias) -> canon ratificado (11).
 *  cat-espacio-civico NO tiene equivalente de rubro comercial: plazas/parques
 *  pertenecen al dominio features public_space, no al Mercado de Proximidad. */
export const MAPEO_CATEGORIAS_AGENT_GOOGLE_A_CANON: Record<string, string | null> = {
  'cat-almacen-barrial': 'food_drink',
  'cat-gastronomia-regional': 'food_drink',
  'cat-taller-oficio': 'home_technical',
  'cat-espacio-civico': null, // dominio public_space (features), no rubro comercial
};

/** Listing de directorio — forma exacta del fixture lote 3A (resuelve el import
 *  de DirectoryListing en capitalTerritoryData.ts). R15: los listings del fixture
 *  son demo con mezcla de instituciones reales sin etiqueta sintetica (hallazgo
 *  registrado en la traza del lote 3A); trustLevel del fixture NO acredita los
 *  estados honestos del repo (ADR-035). El contrato canonico del Mercado de
 *  Proximidad (ComercioFicha*, MARKET-CAP MK-1) vive aparte — este schema tipa el
 *  fixture/stage, no sustituye al canon. */
export const DirectoryListingSchema = z.object({
  id: z.string(),
  nodeId: z.string(),
  actorId: z.string(),
  displayName: z.string(),
  headline: z.string(),
  description: z.string(),
  primaryCategory: z.string(),
  subcategories: z.array(z.string()),
  tags: z.array(z.string()),
  address: z.object({
    street: z.string(),
    number: z.string(),
    neighborhood: z.string(),
    subnodeId: z.string(),
    city: z.string(),
    province: z.string(),
  }),
  location: z.object({ lat: z.number(), lng: z.number(), sourceId: z.string() }),
  serviceModes: z.array(z.string()),
  paymentMethods: z.array(z.string()),
  accessibility: z.array(z.string()),
  trustLevel: z.string(),
  status: z.string(),
  contactPolicy: z.string(),
  contact: z.object({ phone: z.string().optional(), email: z.string().optional(), website: z.string().optional() }).optional(),
  territorialContext: z.object({ subnodeId: z.string().optional(), corridorId: z.string().optional(), landmarkId: z.string().optional() }),
}).strict();
export type DirectoryListing = z.infer<typeof DirectoryListingSchema>;

/* =============================================================================
 * PUENTE LOCALOPPORTUNITY — DECISION DH 2026-10-17 (turno 20): alias puente
 * =============================================================================
 * El fixture apps/web/src/data/capitalTerritoryData.ts importa LocalOpportunity
 * desde '@delocalsoy/contracts'. El modulo oportunidades.js fue eliminado (decision
 * DH 2026-10-17: dominio Bloque 9 canonico unico = Oportunidad* inline en index.ts)
 * y con el el tipo original — el import quedaba roto. Decision DH (traza #243):
 * REPONER el tipo como ALIAS PUENTE que tipa el fixture/stage SIN duplicar el
 * dominio canonico. Los enums espejan los canonicos de index.ts (OportunidadTipoSchema,
 * OportunidadEstadoSchema, ActivoVisibilidadSchema) SIN importarlos: index.ts
 * re-exporta este modulo, importar de vuelta crearia circularidad. categoryCodes se
 * valida contra TAXONOMIA_DIRECTORIO_CANONICA (canon de 11 rubros ratificado, #243).
 * Deuda: cuando el stage migre a Oportunidad* canonicas, este puente se elimina.
 * ============================================================================= */

// Espejos de los enums canonicos de index.ts (ver nota de circularidad arriba).
export const LocalOpportunityTypeSchema = z.enum([
  'human_capacity',
  'productive_capacity',
  'physical_asset',
  'institutional_asset',
  'cultural_asset',
  'detected_demand',
  'market_gap',
  'partnership_opportunity',
  'investment_opportunity',
  'policy_opportunity',
]); // espejo de OportunidadTipoSchema (index.ts)

export const LocalOpportunityStatusSchema = z.enum([
  'detected',
  'under_review',
  'validated',
  'prioritized',
  'in_development',
  'active',
  'implemented',
  'paused',
  'discarded',
  'archived',
]); // espejo de OportunidadEstadoSchema (index.ts)

export const LocalOpportunityVisibilitySchema = z.enum(['public', 'generalized', 'restricted']); // espejo de ActivoVisibilidadSchema (ADR-036)

export const LocalOpportunityEvidenceTypeSchema = z.enum([
  'community_input',
  'survey',
  'platform_data',
  'field_observation',
  'institutional_document',
  'news_source',
  'statistical_source',
]); // espejo del evidence_type de OportunidadEvidenciaSchema (index.ts)

export const LocalOpportunityRoleSchema = z.enum([
  'proposer',
  'beneficiary',
  'provider',
  'partner',
  'validator',
  'supporter',
]); // espejo del role de OportunidadActorSchema (index.ts)

// Estado de validacion del fixture (mismo vocabulario que TerritorialEntity lote 3A).
export const LocalOpportunityValidationStatusSchema = z.enum([
  'corroborated',
  'reviewed',
  'under_review',
  'unreviewed',
]);

export const LocalOpportunityResourceStatusSchema = z.enum(['needed', 'identified', 'committed']);

/** Evidencia del fixture — forma exacta del lote 3A (id + fuente + fecha de captura). */
export const LocalOpportunityEvidenceSchema = z.object({
  id: z.string().min(1),
  sourceId: z.string().min(1),
  evidenceType: LocalOpportunityEvidenceTypeSchema,
  description: z.string().min(1),
  capturedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'capturedAt: YYYY-MM-DD'),
  validationStatus: LocalOpportunityValidationStatusSchema,
}).strict();

/** Actor del fixture — consentimiento obligatorio (Ley 25.326/ADR-027);
 *  contactInfo SOLO stage: nunca persiste ni se expone (relay de plataforma, MK-0). */
export const LocalOpportunityActorSchema = z.object({
  name: z.string().min(1),
  role: LocalOpportunityRoleSchema,
  consentConfirmed: z.boolean(),
  contactInfo: z.string().optional(),
}).strict();

export const LocalOpportunityResourceSchema = z.object({
  resourceType: z.string().min(1),
  description: z.string().min(1),
  status: LocalOpportunityResourceStatusSchema,
}).strict();

export const LocalOpportunityScoreSchema = z.object({
  territorialImpact: z.number().int().min(1).max(5),
  feasibility: z.number().int().min(1).max(5),
  urgency: z.number().int().min(1).max(5),
  totalScore: z.number().int().min(0).max(100),
}).strict();

const CODIGOS_CANON_RUBROS = new Set(TAXONOMIA_DIRECTORIO_CANONICA.map((c) => c.code));

/** ALIAS PUENTE (decision DH 2026-10-17): tipa CAPITAL_OPPORTUNITIES_SEEDS del
 *  fixture lote 3A (5 semillas). NO es contrato de API — el dominio canonico del
 *  Bloque 9 es Oportunidad* (index.ts, NCAP-R6 #158). categoryCodes valida contra
 *  el canon de 11 rubros ratificado (#243); la evidencia exige al menos 1 fuente
 *  (criterio minimo del Bloque 9). */
export const LocalOpportunitySchema = z.object({
  id: z.string().min(1),
  nodeId: z.string().min(1),
  type: LocalOpportunityTypeSchema,
  title: z.string().min(3),
  description: z.string().min(10),
  status: LocalOpportunityStatusSchema,
  territorialContext: z.object({
    subnodeId: z.string().optional(),
    corridorId: z.string().optional(),
    landmarkId: z.string().optional(),
    serviceAreaName: z.string().optional(),
  }),
  actors: z.array(LocalOpportunityActorSchema),
  evidence: z.array(LocalOpportunityEvidenceSchema).min(1, 'criterio Bloque 9: al menos una evidencia por oportunidad'),
  tags: z.array(z.string()),
  categoryCodes: z.array(z.string()).refine((codes) => codes.every((code) => CODIGOS_CANON_RUBROS.has(code)), {
    message: 'categoryCodes debe usar codigos del canon de 11 rubros ratificado (#243)',
  }),
  impactHypothesis: z.string().min(1),
  requiredResources: z.array(LocalOpportunityResourceSchema),
  visibility: LocalOpportunityVisibilitySchema,
  createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'createdAt: YYYY-MM-DD'),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'updatedAt: YYYY-MM-DD'),
  createdBy: z.string().min(1),
  lastReviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'lastReviewedAt: YYYY-MM-DD'),
  score: LocalOpportunityScoreSchema,
}).strict();
export type LocalOpportunity = z.infer<typeof LocalOpportunitySchema>;
