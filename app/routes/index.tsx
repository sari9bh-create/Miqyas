import { createFileRoute } from '@tanstack/react-router';
import { Home } from '@salla.sa/twilight-theme-engine/routes/home';
import { withHead } from '@salla.sa/twilight-theme-engine/tanstack';
import { registerSumuHomeBlocks } from '../components/home/registerSumuComponents';

registerSumuHomeBlocks();

export const Route = (createFileRoute as any)('/{-$locale}/')({
  loader: ({ params }: { params: { locale?: string } }) => Home.loader({ locale: params.locale }),
  head: withHead(Home),
  component: function SumuHomeRoute() {
    const loaderData = Route.useLoaderData();
    return <Home.Component {...loaderData} />;
  },
});
