import { index, route } from '@tanstack/virtual-file-routes';

/**
 * Custom routes merged into Salla's official TanStack Router base routes.
 * Overrides `/` (home storefront) and adds `/videos`, `/categories`, and `/category/$categoryId`.
 */
export const routes = [
  index('index.tsx'),
  route('/videos', 'videos.tsx'),
  route('/categories', 'categories.tsx'),
  route('/category/$categoryId', 'category.$categoryId.tsx'),
];
