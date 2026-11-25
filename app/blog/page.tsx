"use client";

import { useState, useEffect } from "react";
import { NavBar } from "@/components/shared/NavBar";
import { Footer } from "@/components/shared/Footer";
import { PageHero } from "@/components/shared/PageHero";
import { Calendar, ArrowRight, Search, Loader2, User, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Blog, blogPath, formatBlogDate } from "@/lib/blog";

export default function BlogPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchBlogs = async (pageNum: number) => {
    try {
      setLoading(true);
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "/api";
      const res = await fetch(`${apiBase}/blog?page=${pageNum}&limit=12`);
      const data = await res.json();
      if (data.success) {
        setBlogs(data.blogs);
        setTotalPages(data.pagination.pages);
      }
    } catch (err) {
      console.error("Failed to fetch blogs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs(page);
  }, [page]);

  const filteredBlogs = blogs.filter(
    (b) =>
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="theme-astral min-h-screen bg-[#0F3D2E] text-on-surface font-body overflow-x-hidden">
      <NavBar />

      <PageHero
        eyebrow="Stories & Insights"
        eyebrowIcon="menu_book"
        title="The Tropica"
        titleItalic="Journal"
        subtitle="Behind-the-scenes stories, event highlights, culinary experiences, and everything that makes Tropica extraordinary."
        fadeTo="#0F3D2E"
      >
        <div className="max-w-lg mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8A96A]/40" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search articles"
            className="w-full bg-[#0a2e21]/80 backdrop-blur-sm border border-[#C8A96A]/15 rounded-full pl-11 pr-5 py-3.5 text-white placeholder:text-[#C8A96A]/30 focus:outline-none focus:border-[#C8A96A]/50 text-sm transition-colors"
          />
        </div>
      </PageHero>

      {/* Blog Grid */}
      <section className="px-4 md:px-12 pb-20 md:pb-32">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-32">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-8 h-8 text-[#C8A96A] animate-spin" />
                <p className="text-[#C8A96A]/50 text-xs uppercase tracking-widest font-bold">Loading articles...</p>
              </div>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <div className="w-20 h-20 rounded-full bg-[#C8A96A]/5 flex items-center justify-center">
                <Search className="w-8 h-8 text-[#C8A96A]/20" />
              </div>
              <p className="text-white/40 text-base font-headline italic">No articles found</p>
              <p className="text-white/20 text-sm">Check back soon for new stories</p>
            </div>
          ) : (
            <>
              {/* Featured Post (first post) */}
              {filteredBlogs.length > 0 && !searchTerm && page === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7 }}
                  className="mb-16"
                >
                  <Link href={blogPath(filteredBlogs[0].slug)} className="block group">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-[#0a2e21] rounded-2xl border border-[#C8A96A]/10 overflow-hidden hover:border-[#C8A96A]/25 transition-all duration-500">
                    <div className="aspect-video lg:aspect-auto overflow-hidden">
                      <img
                        src={filteredBlogs[0].coverImage}
                        alt={filteredBlogs[0].title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-8 md:p-12 flex flex-col justify-center">
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-[10px] uppercase tracking-widest text-[#C8A96A] font-bold bg-[#C8A96A]/10 px-3 py-1 rounded-full">
                          Featured
                        </span>
                        {filteredBlogs[0].tags[0] && (
                          <span className="text-[10px] uppercase tracking-widest text-[#C8A96A]/50 font-bold">
                            {filteredBlogs[0].tags[0]}
                          </span>
                        )}
                      </div>
                      <h2 className="font-headline text-2xl md:text-4xl italic text-white mb-4 group-hover:text-[#C8A96A] transition-colors duration-300 leading-tight">
                        {filteredBlogs[0].title}
                      </h2>
                      <p className="text-white/50 text-sm mb-6 leading-relaxed line-clamp-3">
                        {filteredBlogs[0].description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-[10px] text-[#C8A96A]/40">
                          <span className="flex items-center gap-1.5">
                            <User className="w-3 h-3" /> {filteredBlogs[0].author}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3" />
                            {formatBlogDate(filteredBlogs[0], {
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <span className="flex items-center gap-1.5 text-[#C8A96A] text-xs font-bold uppercase tracking-widest group-hover:gap-3 transition-all duration-300">
                          Read <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                  </Link>
                </motion.div>
              )}

              {/* Blog Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {(searchTerm || page > 1 ? filteredBlogs : filteredBlogs.slice(1)).map((blog, idx) => (
                  <motion.div
                    key={blog._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: idx * 0.08 }}
                  >
                    <Link href={blogPath(blog.slug)} className="block group h-full">
                    <div className="h-full bg-[#0a2e21] rounded-2xl border border-[#C8A96A]/10 overflow-hidden hover:border-[#C8A96A]/25 hover:shadow-[0_20px_60px_-15px_rgba(200,169,106,0.1)] transition-all duration-500">
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={blog.coverImage}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 brightness-[0.85] group-hover:brightness-100"
                        />
                      </div>
                      <div className="p-6">
                        {blog.tags.length > 0 && (
                          <div className="flex gap-2 mb-3">
                            {blog.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="text-[9px] uppercase tracking-widest text-[#C8A96A]/60 font-bold"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <h3 className="font-headline text-lg italic text-white mb-2 group-hover:text-[#C8A96A] transition-colors duration-300 line-clamp-2 leading-snug">
                          {blog.title}
                        </h3>
                        <p className="text-white/40 text-xs mb-4 line-clamp-2 leading-relaxed">
                          {blog.description}
                        </p>
                        <div className="flex items-center justify-between pt-4 border-t border-[#C8A96A]/5">
                          <span className="text-[10px] text-[#C8A96A]/30 flex items-center gap-1.5">
                            <Calendar className="w-3 h-3" />
                            {formatBlogDate(blog, {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span className="flex items-center gap-1 text-[#C8A96A]/60 text-[10px] font-bold uppercase tracking-widest group-hover:text-[#C8A96A] group-hover:gap-2 transition-all duration-300">
                            Read <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-16">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg border border-[#C8A96A]/15 text-[#C8A96A]/50 hover:text-[#C8A96A] hover:border-[#C8A96A]/30 disabled:opacity-30 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-[#C8A96A]/50 text-xs font-bold uppercase tracking-widest">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg border border-[#C8A96A]/15 text-[#C8A96A]/50 hover:text-[#C8A96A] hover:border-[#C8A96A]/30 disabled:opacity-30 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
