"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Loader2, Share2, User } from "lucide-react";
import toast from "react-hot-toast";
import { NavBar } from "@/components/shared/NavBar";
import { Footer } from "@/components/shared/Footer";
import { PageHero } from "@/components/shared/PageHero";
import { BlogDetail, formatBlogDate, renderBlogContent } from "@/lib/blog";

export default function BlogPostClient({ slug, initialBlog }: { slug: string; initialBlog: BlogDetail | null }) {
  const [blog, setBlog] = useState<BlogDetail | null>(initialBlog);
  const [status, setStatus] = useState<"ready" | "loading" | "missing" | "error">(initialBlog ? "ready" : "loading");

  // Server could not reach the API → load it in the browser instead
  useEffect(() => {
    if (initialBlog) return;
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "/api";
    fetch(`${apiBase}/blog/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (res.status === 404) return setStatus("missing");
        const data = await res.json();
        if (data.success) {
          setBlog(data.blog);
          setStatus("ready");
        } else setStatus("error");
      })
      .catch(() => setStatus("error"));
  }, [slug, initialBlog]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: blog?.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* user closed the share sheet */
    }
  };

  return (
    <div className="theme-astral min-h-screen bg-[#0F3D2E] text-on-surface font-body overflow-x-hidden">
      <NavBar />

      {status !== "ready" || !blog ? (
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 px-4 pt-28 text-center">
          {status === "loading" ? (
            <Loader2 className="w-8 h-8 text-[#C8A96A] animate-spin" />
          ) : (
            <>
              <p className="font-headline italic text-2xl text-white/70">
                {status === "missing" ? "This article could not be found" : "Could not load this article"}
              </p>
              <Link href="/blog/" className="text-[#C8A96A] text-xs font-bold uppercase tracking-widest hover:underline">
                Back to the Journal
              </Link>
            </>
          )}
        </div>
      ) : (
        <>
          <PageHero
            eyebrow={blog.tags[0] || "The Tropica Journal"}
            eyebrowIcon="menu_book"
            title={blog.title}
            subtitle={blog.description}
            image={blog.coverImage}
            imageAlt={blog.title}
            fadeTo="#0F3D2E"
          >
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#C8A96A]/70">
              <span className="flex items-center gap-2">
                <User className="w-3.5 h-3.5" /> {blog.author}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                {formatBlogDate(blog, { month: "long", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </PageHero>

          <article className="max-w-3xl mx-auto px-4 sm:px-6 pb-20 md:pb-28">
            <div className="flex items-center justify-between mb-10 pb-6 border-b border-[#C8A96A]/10">
              <Link
                href="/blog/"
                className="inline-flex items-center gap-2 text-[#C8A96A]/70 hover:text-[#C8A96A] text-xs font-bold uppercase tracking-widest"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> All articles
              </Link>
              <button
                onClick={share}
                className="inline-flex items-center gap-2 text-[#C8A96A]/70 hover:text-[#C8A96A] text-xs font-bold uppercase tracking-widest cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
            </div>

            <div
              className="prose prose-invert max-w-none text-white/70 leading-relaxed text-base md:text-lg"
              dangerouslySetInnerHTML={{
                __html: `<p class="text-white/70 leading-relaxed mb-4">${renderBlogContent(blog.content)}</p>`
              }}
            />

            {blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-12">
                {blog.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[9px] uppercase tracking-widest text-[#C8A96A] font-bold bg-[#C8A96A]/10 px-3 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {blog.images.length > 0 && (
              <div className="mt-12 pt-8 border-t border-[#C8A96A]/10">
                <h2 className="font-headline text-xl italic text-[#C8A96A] mb-6">Gallery</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {blog.images.map((img, idx) => (
                    <div key={idx} className="aspect-square rounded-xl overflow-hidden">
                      <img
                        src={img}
                        alt={`${blog.title} — photo ${idx + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        </>
      )}

      <Footer />
    </div>
  );
}
