import type { Metadata } from 'next';
import AuthorBlogList from './AuthorBlogList';
import { getAuthorNameFromSlug } from '@/lib/blog-author';

type BlogAuthorPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BlogAuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const authorName = getAuthorNameFromSlug(slug);
  const title = `More insights from ${authorName}`;
  const description = `Browse the latest blog articles by ${authorName}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
  };
}

export default async function BlogAuthorPage({ params }: BlogAuthorPageProps) {
  const { slug } = await params;

  return <AuthorBlogList authorSlug={slug} />;
}
