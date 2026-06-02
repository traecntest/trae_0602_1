"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Truck, Award, Heart, Users, Target, Eye } from "lucide-react";
import { CMSPage } from "@/types";
import { formatDate, parseCmsContent } from "@/lib/utils";

export default function AboutPage() {
  const [page, setPage] = useState<CMSPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPage();
  }, []);

  const fetchPage = async () => {
    try {
      const res = await fetch("/api/cms/about");
      const data = await res.json();
      if (data.success && data.data) {
        setPage(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch about page:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const content = page ? parseCmsContent(page.content) : {};

  const features = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: "正品保障",
      description: "所有商品均为正品，假一赔十，让您购物无忧",
    },
    {
      icon: <Truck className="w-8 h-8" />,
      title: "极速配送",
      description: "全国主要城市次日达，偏远地区3-5天送达",
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: "七天无理由",
      description: "签收后7天内无理由退换货，退换货",
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: "贴心客服",
      description: "7x24小时在线客服，随时为您解答问题",
    },
  ];

  const values = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "我们的使命",
      description:
        "为每一位顾客提供高品质的商品和卓越的购物体验，让购物变得简单、愉悦。",
    },
    {
      icon: <Eye className="w-6 h-6" />,
      title: "我们的愿景",
      description:
        "成为中国最受信赖的电商平台，引领品质生活方式的首选购物平台。",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "核心价值观",
      description:
        "诚信为本，客户至上，创新驱动，追求卓越。",
    },
  ];

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-12 w-48 bg-primary-200 rounded mb-8" />
          <div className="h-64 bg-primary-100 rounded-2xl" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="h-48 bg-primary-100 rounded-2xl" />
            <div className="h-48 bg-primary-100 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
        className="text-center mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="font-display text-4xl lg:text-5xl font-bold text-primary mb-6">
          {page?.title || "关于我们"}
        </h1>
        <p className="text-xl text-primary-600 max-w-2xl mx-auto leading-relaxed">
          {content.description ||
            "我们致力于为每一位顾客提供高品质的商品和卓越的购物体验，让购物变得简单、愉悦。我们相信，优质的产品和贴心的服务是赢得顾客信任的基石。"}
        </p>
      </motion.div>

      <motion.div
        className="bg-gradient-to-br from-primary to-primary-800 rounded-3xl p-12 text-white mb-16"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div>
            <p className="text-5xl font-display font-bold text-accent mb-2">50
              <span className="text-2xl">+</span>
            </p>
            <p className="text-white/80">精选品牌
          </p>
          </div>
          <div>
            <p className="text-5xl font-display font-bold text-accent mb-2">100
              <span className="text-2xl">万+</span>
            </p>
            <p className="text-white/80">满意顾客
          </p>
          </div>
          <div>
            <p className="text-5xl font-display font-bold text-accent mb-2">99
              <span className="text-2xl">.8
                %</span>
            </p>
            <p className="text-white/80">好评率
          </p>
          </div>
        </div>
      </motion.div>

      <div className="mb-16">
        <h2 className="font-display text-3xl font-bold text-primary text-center mb-12">
          为什么选择我们
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
              className="bg-white rounded-2xl p-8 shadow-sm border border-primary-100 text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-accent"
              >
                {feature.icon}
              </div>
              <h3 className="font-display text-xl font-bold text-primary mb-2">
                {feature.title}
              </h3>
              <p className="text-primary-600 text-sm">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mb-16">
        <h2 className="font-display text-3xl font-bold text-primary text-center mb-12">
          我们的理念
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
              className="bg-cream rounded-2xl p-8"
            >
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white mb-4"
              >
                {value.icon}
              </div>
              <h3 className="font-display text-xl font-bold text-primary mb-3">
                {value.title}
              </h3>
              <p className="text-primary-600">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      <motion.div
        className="bg-cream rounded-3xl p-12 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        <h2 className="font-display text-3xl font-bold text-primary mb-4">
          联系我们
        </h2>
        <p className="text-primary-600 mb-8 max-w-xl mx-auto">
          如果您有任何问题或建议，欢迎随时联系我们
        </p>
        <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          <div>
            <p className="text-sm text-primary-500 mb-1">客服热线</p>
            <p className="font-semibold text-primary">400-888-8888
            </p>
          </div>
          <div>
            <p className="text-sm text-primary-500 mb-1">工作时间</p>
            <p className="font-semibold text-primary">
              周一至周日 9:00-21:00
            </p>
          </div>
          <div>
            <p className="text-sm text-primary-500 mb-1">邮箱</p>
            <p className="font-semibold text-primary">
              service@example.com
            </p>
          </div>
        </div>
        {page && (
          <p className="text-sm text-primary-400 mt-8">
            最后更新：{formatDate(page.updatedAt)}
          </p>
        )}
      </motion.div>
    </motion.div>
    </div>
  );
}
