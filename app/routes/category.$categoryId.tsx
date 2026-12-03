import { createFileRoute } from '@tanstack/react-router';
import { category as sallaCategoryApi } from '@salla.sa/twilight-theme-engine/api/category';
import { product as sallaProductApi } from '@salla.sa/twilight-theme-engine/api/product';
import { CategoryDetailPage } from '../components/categories/CategoryDetailPage';

export const Route = (createFileRoute as any)('/{-$locale}/category/$categoryId')({
  loader: async ({
    context,
    params,
  }: {
    context: { queryClient: any };
    params: { categoryId: string };
  }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(sallaCategoryApi.queries.list()),
      context.queryClient.ensureQueryData(
        sallaProductApi.queries.list({ source: 'latest', perPage: 24 }),
      ),
    ]);
    return { categoryId: params.categoryId };
  },
  component: function SumuCategoryDetailRoute() {
    const { categoryId } = Route.useParams();
    return <CategoryDetailPage categoryId={categoryId} />;
  },
});
