import { Metadata } from 'next';
import { getMoveDetails } from '@/lib/api/getMoveDetails';
import { PageLayout } from '@/shared/ui/page-layout';
import { MovieByIdPageContent } from './MovieByIdPageContent';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: movieId } = await params;
  const movieData = await getMoveDetails(movieId);
  return {
    title: `ArrowFlicks - ${movieData ? movieData.title : movieId}`,
    description: `Page with full information about movie ${movieData ? movieData.title : movieId}. Overview: ${movieData ? movieData.title : 'not available'}`,
  };
}

export async function MovieByIdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: movieId } = await params;

  return (
    <PageLayout>
      <MovieByIdPageContent movieId={movieId} />
    </PageLayout>
  );
}
