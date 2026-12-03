import { createFileRoute } from '@tanstack/react-router';
import { product as sallaProductApi } from '@salla.sa/twilight-theme-engine/api/product';
import { home as sallaHomeApi } from '@salla.sa/twilight-theme-engine/api/home';
import { VideoFeedPlayer } from '../components/video/VideoFeedPlayer';

export const Route = (createFileRoute as any)('/{-$locale}/videos')({
  validateSearch: (search: Record<string, unknown>) => ({
    v: typeof search.v === 'string' ? search.v : undefined,
  }),
  loader: async ({ context }: { context: { queryClient: any } }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(sallaHomeApi.queries.components()),
      context.queryClient.ensureQueryData(
        sallaProductApi.queries.list({ source: 'latest', perPage: 24 }),
      ),
    ]);
    return {};
  },
  component: function SumuVideosRoute() {
    const { v } = Route.useSearch();
    return <VideoFeedPlayer initialVideoId={v} />;
  },
});
