export const contentSections = {
  customers: {
    title: 'Clientes',
    description: 'Edita el indicador de clientes que aparece en la página pública. No consulta datos de MikroWisp.',
    type: 'customers',
    fields: [
      { name: 'badge', label: 'Indicador corto', required: true },
      { name: 'caption', label: 'Texto de clientes', required: true },
      { name: 'location', label: 'Ubicación', required: true },
      { name: 'active', label: 'Visible en la página', type: 'checkbox', defaultValue: true },
    ],
  },
  plans: {
    title: 'Planes',
    description: 'Los planes activos se muestran en la página pública.',
    type: 'plans',
    fields: [
      { name: 'name', label: 'Nombre del plan', required: true },
      { name: 'speedDownload', label: 'Velocidad de bajada (Mbps)', type: 'number', required: true },
      { name: 'speedUpload', label: 'Velocidad de subida (Mbps)', type: 'number', required: true },
      { name: 'price', label: 'Precio mensual (RD$)', type: 'number', required: true },
      { name: 'featured', label: 'Destacar este plan', type: 'checkbox' },
      { name: 'active', label: 'Visible en la página', type: 'checkbox', defaultValue: true },
    ],
  },
  coverages: {
    title: 'Coberturas',
    description: 'Administra los sectores, la imagen y la ubicación que aparece al desplegar cada zona. Para mostrar el mapa interactivo, usa una URL de Google Maps con dirección, coordenadas o formato de inserción.',
    type: 'coverages',
    fields: [
      { name: 'name', label: 'Nombre del sector', required: true },
      { name: 'image', label: 'Ruta de imagen (/assets/sectores/archivo.jpg)', required: true },
      {
        name: 'locationUrl',
        label: 'Enlace de ubicación de Google Maps (opcional)',
        type: 'url',
        help: 'Usa un enlace con dirección, coordenadas o formato de inserción para que el mapa se muestre en la página.',
      },
      { name: 'active', label: 'Visible en la página', type: 'checkbox', defaultValue: true },
    ],
  },
  offers: {
    title: 'Ofertas',
    description: 'Las 12 ofertas mensuales están precargadas. Las ofertas activas rotan en la cinta superior del banner.',
    type: 'offers',
    fields: [
      { name: 'title', label: 'Título', required: true },
      { name: 'description', label: 'Descripción de la oferta', type: 'textarea', required: true },
      { name: 'url', label: 'Enlace opcional (ruta interna o URL HTTPS)' },
      { name: 'active', label: 'Visible en la página', type: 'checkbox', defaultValue: true },
    ],
  },
};

export const emptyValues = fields => Object.fromEntries(
  fields.map(field => [field.name, field.defaultValue ?? (field.type === 'checkbox' ? false : '')]),
);
