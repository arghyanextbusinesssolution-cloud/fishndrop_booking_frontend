export interface Blog {
  _id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  images: string[];
  author: string;
  tags: string[];
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface BlogDetail extends Blog {
  content: string;
}

/** Public URL of one article (next.config has trailingSlash: true). */
export const blogPath = (slug: string) => `/blog/${encodeURIComponent(slug)}/`;

export const formatBlogDate = (b: Pick<Blog, "publishedAt" | "createdAt">, opts: Intl.DateTimeFormatOptions) =>
  new Date(b.publishedAt || b.createdAt).toLocaleDateString("en-US", opts);

/** Simple markdown → HTML for admin-authored article content. */
export const renderBlogContent = (md: string): string =>
  md
    .replace(/## (.+)/g, '<h2 class="font-headline text-2xl md:text-3xl italic text-[#C8A96A] mt-10 mb-4">$1</h2>')
    .replace(/### (.+)/g, '<h3 class="font-headline text-xl italic text-[#C8A96A] mt-8 mb-3">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(
      /\[(.+?)\]\((.+?)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[#C8A96A] underline hover:text-[#E8CB8A] transition-colors">$1</a>'
    )
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-[#C8A96A]/30 pl-4 my-4 text-white/60 italic">$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li class="text-white/80 ml-4 list-disc mb-1">$1</li>')
    .replace(/\n\n/g, '</p><p class="text-white/70 leading-relaxed mb-4">')
    .replace(/\n/g, "<br/>");
