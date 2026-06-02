"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Edit2,
  Save,
  Loader2,
  Home,
  ShoppingBag,
  Info,
} from "lucide-react";
import { CMSPage } from "@/types";
import { formatDate } from "@/lib/utils";
import { cmsPageSchema } from "@/lib/validation";
import { z } from "zod";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

type CmsPageInput = z.infer<typeof cmsPageSchema>;

export default function AdminCmsPage() {
  const [pages, setPages] = useState<CMSPage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<CmsPageInput>({
    title: "",
    content: "",
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const res = await fetch("/api/cms/home");
      const homeData = await res.json();

      const res2 = await fetch("/api/cms/about");
      const aboutData = await res2.json();

      const fetchedPages: CMSPage[] = [];
      if (homeData.success && homeData.data) {
        fetchedPages.push(homeData.data);
      }
      if (aboutData.success && aboutData.data) {
        fetchedPages.push(aboutData.data);
      }

      setPages(fetchedPages);
    } catch (error) {
      console.error("Failed to fetch pages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const startEditing = (page: CMSPage) => {
    setEditingSlug(page.slug);
    setEditForm({
      title: page.title,
      content: page.content || "",
    });
  };

  const cancelEditing = () => {
    setEditingSlug(null);
    setEditForm({ title: "", content: "" });
  };

  const savePage = async (slug: string) => {
    try {
      const validated = cmsPageSchema.parse(editForm);
      setIsSaving(true);

      const res = await fetch(`/api/cms/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      const data = await res.json();
      if (data.success) {
        setEditingSlug(null);
        fetchPages();
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        alert(error.errors[0].message);
      }
      console.error("Failed to save page:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const getPageIcon = (slug: string) => {
    switch (slug) {
      case "home":
        return <Home className="w-5 h-5" />;
      case "products":
        return <ShoppingBag className="w-5 h-5" />;
      case "about":
        return <Info className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const getPageName = (slug: string) => {
    switch (slug) {
      case "home":
        return "首页";
      case "products":
        return "产品列表页";
      case "about":
        return "关于页面";
      default:
        return slug;
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-10 w-40 bg-primary-200 rounded mb-8" />
          {[1, 2].map((i) => (
            <div key={i} className="h-40 bg-primary-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-primary flex items-center gap-3">
            <FileText className="w-8 h-8" />
            CMS 页面管理
          </h1>
          <p className="text-primary-500 mt-1">
            管理网站的静态页面内容
          </p>
        </div>

        <div className="space-y-6">
          {pages.map((page, index) => (
            <motion.div
              key={page.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              className="bg-white rounded-xl shadow-sm border border-primary-100 overflow-hidden"
            >
              <div className="px-6 py-4 bg-cream border-b border-primary-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white">
                    {getPageIcon(page.slug)}
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-primary">
                      {getPageName(page.slug)}
                    </h2>
                    <p className="text-sm text-primary-500">
                      路径：/{page.slug === "home" ? "" : page.slug}
                    </p>
                  </div>
                </div>
                {editingSlug !== page.slug && (
                  <Button variant="ghost" size="sm" onClick={() => startEditing(page)}>
                    <Edit2 className="w-4 h-4 mr-2" />
                    编辑
                  </Button>
                )}
              </div>

              <div className="p-6">
                {editingSlug === page.slug ? (
                  <div className="space-y-4">
                    <Input
                      label="页面标题"
                      value={editForm.title}
                      onChange={(e) =>
                        setEditForm({ ...editForm, title: e.target.value })
                      }
                      placeholder="请输入页面标题"
                    />
                    <div>
                      <label className="block text-sm font-medium text-primary mb-2">
                        页面内容 (JSON 格式或纯文本)
                      </label>
                      <textarea
                        value={editForm.content}
                        onChange={(e) =>
                          setEditForm({ ...editForm, content: e.target.value })
                        }
                        placeholder="请输入页面内容，可以是 JSON 格式或纯文本"
                        rows={8}
                        className="w-full px-4 py-3 border border-primary-200 rounded-lg focus:ring-2 focus:ring-accent/20 focus:border-accent outline-none transition-all resize-y font-mono text-sm"
                      />
                      <p className="text-xs text-primary-400 mt-2">
                        提示：可以使用 JSON 格式存储结构化内容，例如 {"{\"description\": \"首页描述\", \"bannerTitle\": \"标题\"}"}
                      </p>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button
                        variant="accent"
                        size="lg"
                        onClick={() => savePage(page.slug)}
                        isLoading={isSaving}
                      >
                        <Save className="w-5 h-5 mr-2" />
                        保存
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={cancelEditing}
                        disabled={isSaving}
                      >
                        取消
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="mb-4">
                      <p className="text-sm text-primary-500 mb-1">当前标题</p>
                      <p className="font-medium text-primary">{page.title}</p>
                    </div>
                    <div className="mb-4">
                      <p className="text-sm text-primary-500 mb-1">当前内容</p>
                      <div className="bg-cream rounded-lg p-4">
                        <pre className="text-sm text-primary-700 whitespace-pre-wrap font-mono">
                          {page.content || "暂无内容"}
                        </pre>
                      </div>
                    </div>
                    <p className="text-xs text-primary-400">
                      最后更新：{formatDate(page.updatedAt)}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {pages.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-primary-100 p-12 text-center">
              <FileText className="w-16 h-16 mx-auto mb-4 text-primary-200" />
              <p className="text-primary-500">没有 CMS 页面</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
