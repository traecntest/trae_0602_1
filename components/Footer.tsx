import Link from "next/link";
import { Package, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <Package className="w-8 h-8 text-accent" />
              <span className="font-display text-2xl font-bold">E-Shop</span>
            </Link>
            <p className="text-primary-300 max-w-md">
              精选品质商品，为您的生活添彩。我们致力于为客户提供优质的商品和卓越的购物体验。
            </p>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold mb-4">快速链接</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/products" className="text-primary-300 hover:text-accent transition-colors">
                  全部商品
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-primary-300 hover:text-accent transition-colors">
                  关于我们
                </Link>
              </li>
              <li>
                <Link href="/orders" className="text-primary-300 hover:text-accent transition-colors">
                  我的订单
                </Link>
              </li>
              <li>
                <Link href="/admin/cms" className="text-primary-300 hover:text-accent transition-colors">
                  内容管理
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold mb-4">联系我们</h4>
            <ul className="space-y-3">
              <li className="flex items-center space-x-2 text-primary-300">
                <Mail className="w-4 h-4" />
                <span>contact@example.com</span>
              </li>
              <li className="flex items-center space-x-2 text-primary-300">
                <Phone className="w-4 h-4" />
                <span>400-888-8888</span>
              </li>
              <li className="flex items-start space-x-2 text-primary-300">
                <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                <span>北京市朝阳区建国路88号</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-800 mt-8 pt-8 text-center text-primary-400 text-sm">
          <p>&copy; {new Date().getFullYear()} E-Shop. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
