import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPostClient from "@/components/pages/BlogPostClient";
import type { BlogDetail } from "@/lib/blog";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.tropica.nyc").replace(/\/+$/, "");
const RAW_API = process.env.NEXT_PUBLIC_API_URL || "";
// The server can only call an absolute API URL; a relative "/api" only works in the browser
const API = (/^https?:\/\//i.test(RAW_API) ? RAW_API : "https://fishndropbackend.nextbusinesssolution.com/api").replace(/\/+$/, "");

type Params = { params: { slug: string } };

/** undefined = API unreachable (let the browser retry), null = article does not exist */
const getBlog = async (slug: string): Promise<BlogDetail | null | undefined> => {
  try {
    const res = await fetch(`${API}/blog/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000)
    });
    if (res.status === 404) return null;
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.success ? (data.blog as BlogDetail) : undefined;
  } catch {
    return undefined;
  }
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const blog = await getBlog(params.slug);
  const url = `${SITE}/blog/${encodeURIComponent(params.slug)}/`;
  if (!blog) return { title: "The Tropica Journal | Tropica", alternates: { canonical: url } };
  const title = `${blog.title} | Tropica Journal`;
  return {
    title,
    description: blog.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: blog.description,
      url,
      siteName: "Tropica",
      images: blog.coverImage ? [{ url: blog.coverImage, alt: blog.title }] : undefined,
      locale: "en_US",
      type: "article",
      publishedTime: blog.publishedAt || undefined,
      authors: blog.author ? [blog.author] : undefined,
      tags: blog.tags
    },
    twitter: { card: "summary_large_image", title, description: blog.description }
  };
}

export default async function BlogPostPage({ params }: Params) {
  const blog = await getBlog(params.slug);
  if (blog === null) notFound();
  return <BlogPostClient slug={params.slug} initialBlog={blog ?? null} />;
}
