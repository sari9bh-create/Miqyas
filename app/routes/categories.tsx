import { createFileRoute } from '@tanstack/react-router';
import { category as sallaCategoryApi } from '@salla.sa/twilight-theme-engine/api/category';
import { product as sallaProductApi } from '@salla.sa/twilight-theme-engine/api/product';
import { CategoriesDirectoryPage } from '../components/categories/CategoriesDirectoryPage';

export const Route = (createFileRoute as any)('/{-$locale}/categories')({
  loader: async ({ context }: { context: { queryClient: any } }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(sallaCategoryApi.queries.list()),
      context.queryClient.ensureQueryData(
        sallaProductApi.queries.list({ source: 'latest', perPage: 24 }),
      ),
    ]);
    return {};
  },
  component: function SumuCategoriesRoute() {
    return <CategoriesDirectoryPage />;
  },
});
