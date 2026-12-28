export interface Blog {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  shortDescriptionTwo?: string;
  content: string;
  authorName?: string;
  category?: string;
  tags?: string[];
  socialLinks?: {
    twitter?: string;
    facebook?: string;
    pinterest?: string;
    instagram?: string;
  };
  commentsCount?: number;
  published: boolean;
  coverImage?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}
