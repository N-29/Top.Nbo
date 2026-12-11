export const INCIDENTS = [
  {
    name: 'Eastleigh',
    structure: '12 storey residential building',
    date: '23 Oct 2026',
    fatalities: 8,
    terrainNote: 'Lowland Nairobi River basin prone to seasonal drainage saturation.',
    detail: '12 storey building, 23 Oct 2026. 8 lives lost.',
    lat: -1.2745,
    lng: 36.8470,
  },
  {
    name: 'Syokimau',
    structure: '8 storey residential block',
    date: '13 Nov 2026',
    fatalities: 6,
    terrainNote: 'Black cotton clay plains requiring deep foundations and moisture control.',
    detail: '8 storey building, 13 Nov 2026. 6 lives lost.',
    lat: -1.3556,
    lng: 36.9393,
  },
  {
    name: 'Riverside Drive',
    structure: 'Excavation retaining wall',
    date: '14 Nov 2026',
    fatalities: 4,
    terrainNote: 'Steep valley slope near a river tributary with high wet soil pressure.',
    detail: 'Retaining wall, 14 Nov 2026. 4 lives lost.',
    lat: -1.2685,
    lng: 36.8040,
  },
]

export const COLLAPSE_GALLERY = [
  {
    src: '/nairobi_collapses/Web1.jpg',
    title: 'Collapsed Slab Inspection',
    location: 'Nairobi',
    caption: 'Responders assessing collapsed concrete floor slabs after structural failure.',
  },
  {
    src: '/nairobi_collapses/web2.jpg',
    title: 'Search and Rescue',
    location: 'Nairobi West',
    caption: 'Rescue teams clearing collapsed masonry beside neighbouring apartment blocks.',
  },
  {
    src: '/nairobi_collapses/web3.jpg',
    title: 'Emergency Site Cordoning',
    location: 'Nairobi County',
    caption: 'Disaster response teams coordinating debris clearance and site safety.',
  },
]

export const SEVERITY_CODES = [
  { code: 1, label: 'Code 1: Minor', summary: 'Hairline plaster cracks for routine monitoring.' },
  { code: 2, label: 'Code 2: Low', summary: 'Surface dampness or cosmetic cracks needing maintenance.' },
  { code: 3, label: 'Code 3: Moderate', summary: 'Recurring masonry cracks or pooling water needing inspection.' },
  { code: 4, label: 'Code 4: High', summary: 'Widening wall or beam fractures requiring urgent engineering review.' },
  { code: 5, label: 'Code 5: Very Dangerous', summary: 'Critical structural distress requiring evacuation and immediate personnel.' },
]
