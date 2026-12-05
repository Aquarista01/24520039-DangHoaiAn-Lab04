export const plates = [
  {
    id: 'rocket',
    category: 'Space',
    title: 'The launch pad',
    alt: 'A floodlit Falcon 9 stands between lattice towers against a dark blue sky.',
    note: 'Falcon 9 carries the DSCOVR observatory from Cape Canaveral.',
    credit: 'SpaceX',
    width: 640,
    height: 427,
  },
  {
    id: 'astronaut',
    category: 'Portraits',
    title: 'Eileen Collins',
    alt: 'Astronaut Eileen Collins in an orange flight suit beside a shuttle model.',
    note: 'An official NASA portrait presents the pilot alongside the spacecraft she flew.',
    credit: 'NASA',
    width: 512,
    height: 512,
  },
  {
    id: 'moon',
    category: 'Space',
    title: 'The lunar surface',
    alt: 'A grayscale field of overlapping lunar craters and shadows.',
    note: 'Shadows along the crater rims reveal the relief of the lunar surface.',
    credit: 'scikit-image sample archive',
    width: 512,
    height: 512,
  },
  {
    id: 'camera',
    category: 'Portraits',
    title: 'Behind the camera',
    alt: 'A photographer leans into a tripod-mounted camera outdoors.',
    note: 'The photographer and tripod stand out against the pale sky and distant buildings.',
    credit: 'scikit-image sample archive',
    width: 512,
    height: 512,
  },
];

export function selection(params) {
  return {
    category: params.get('category') || 'All',
    photoId: params.get('photoId'),
  };
}
