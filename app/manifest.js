export default function manifest() {
  return {
    name: 'Family Closet',
    short_name: 'Closet',
    description: 'One digital closet for the whole family.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0F1524',
    theme_color: '#0F1524',
    categories: ['lifestyle', 'utilities'],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'My Closet', short_name: 'Closet', url: '/closet', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Add clothes', short_name: 'Add', url: '/add', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
      { name: 'Stylist', short_name: 'Stylist', url: '/stylist', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
