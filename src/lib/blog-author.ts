import type { WebsiteBlogItem } from '@/services/blogs.service';

type BlogAuthorFields = Pick<WebsiteBlogItem, 'author' | 'authorName'>;

export function getWebsiteBlogAuthorName(blog?: BlogAuthorFields | null): string {
  return (
    blog?.author?.name?.trim() || blog?.author?.fullName?.trim() || blog?.authorName?.trim() || ''
  );
}

export function slugifyAuthorName(authorName: string): string {
  return authorName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getAuthorNameFromSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
