import { ArtworkDetail } from '../../../components/artworks/ArtworkDetail';

export default async function ArtworkDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArtworkDetail key={id} id={id} />;
}
