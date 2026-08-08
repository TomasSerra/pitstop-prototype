export const SERVICE_OPTIONS = [
  { name: 'Cambio de aceite', icon: '/icons/oil.webp' },
  { name: 'Filtros', icon: '/icons/filter.webp' },
  { name: 'Filtro de aire', icon: '/icons/filter.webp' },
  { name: 'Filtro de aceite', icon: '/icons/oil-filter.webp' },
  { name: 'Filtro de combustible', icon: '/icons/filter.webp' },
  { name: 'Frenos', icon: '/icons/wheels.webp' },
  { name: 'Líquido de frenos', icon: '/icons/general.webp' },
  { name: 'Neumáticos', icon: '/icons/wheels.webp' },
  { name: 'Rotación de neumáticos', icon: '/icons/wheels.webp' },
  { name: 'Alineación de neumáticos', icon: '/icons/wheels.webp' },
  { name: 'Alineación y balanceo', icon: '/icons/wheels.webp' },
  { name: 'Batería', icon: '/icons/batery.webp' },
  { name: 'Correa de distribución', icon: '/icons/engine.webp' },
  { name: 'Motor', icon: '/icons/engine.webp' },
  { name: 'Caja y transmisión', icon: '/icons/gear.webp' },
  { name: 'Refrigerante', icon: '/icons/refrigerante.webp' },
  { name: 'Bujías', icon: '/icons/spark-plug.webp' },
  { name: 'Suspensión', icon: '/icons/suspension.webp' },
  { name: 'Turbo', icon: '/icons/turbo.webp' },
  { name: 'Luces', icon: '/icons/light.webp' },
  { name: 'Limpieza', icon: '/icons/clean.webp' },
  { name: 'Otro', icon: '/icons/general.webp' },
] as const

export const DEFAULT_SERVICE = SERVICE_OPTIONS[0].name

export const DEFAULT_FREQUENCIES = [
  {
    type: 'Cambio de aceite',
    intervalKm: 10000,
    intervalMonths: 6,
  },
  {
    type: 'Alineación de neumáticos',
    intervalKm: 10000,
    intervalMonths: 12,
  },
  {
    type: 'Filtro de aire',
    intervalKm: 15000,
    intervalMonths: 12,
  },
  {
    type: 'Filtro de aceite',
    intervalKm: 10000,
    intervalMonths: 6,
  },
  {
    type: 'Correa de distribución',
    intervalKm: 100000,
    intervalMonths: 60,
  },
] as const

export function isKnownService(type: string): boolean {
  return SERVICE_OPTIONS.some((service) => service.name === type)
}

export function serviceIconPath(type: string): string {
  if (type === 'Identificación') return '/icons/car.webp'
  return (
    SERVICE_OPTIONS.find((service) => service.name === type)?.icon ??
    '/icons/general.webp'
  )
}
