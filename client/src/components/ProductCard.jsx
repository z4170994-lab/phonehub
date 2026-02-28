import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Heart, Badge } from 'lucide-react';
import { useCart } from '../context/CartContext';

const conditionLabel = { new: 'جديد', used: 'مستعمل' };
const conditionColor = { new: 'bg-green-100 text-green-700', used: 'bg-yellow-100 text-yellow-700' };

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const images = Array.isArray(product.images) ? product.images : JSON.parse(product.images || '[]');
  const image = images[0] || 'https://placehold.co/300x300/e5e7eb/9ca3af?text=No+Image';
  const finalPrice = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discount = hasDiscount ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;

  return (
    <div className="card group fade-in flex flex-col">
      {/* Image */}
      <Link to={`/products/${product.id}`} className="block overflow-hidden bg-gray-50 relative" style={{ aspectRatio: '1' }}>
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={e => { e.target.src = 'https://placehold.co/300x300/e5e7eb/9ca3af?text=No+Image'; }}
        />
        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <span className={`badge text-xs font-semibold ${conditionColor[product.condition]}`}>
            {conditionLabel[product.condition]}
          </span>
          {hasDiscount && (
            <span className="badge bg-red-500 text-white text-xs font-bold">-{discount}%</span>
          )}
          {product.featured && (
            <span className="badge bg-primary-600 text-white text-xs font-bold">مميز</span>
          )}
          {product.stock === 0 && (
            <span className="badge bg-gray-700 text-white text-xs font-bold">نفد المخزون</span>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-gray-400 font-medium mb-1">{product.brand}</p>
        <Link to={`/products/${product.id}`} className="font-bold text-gray-900 hover:text-primary-600 transition-colors text-sm leading-tight mb-2 line-clamp-2">
          {product.name}
        </Link>

        {/* Specs pills */}
        <div className="flex flex-wrap gap-1 mb-3">
          {[product.ram, product.storage].map(spec => (
            <span key={spec} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{spec}</span>
          ))}
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <Star size={13} className="text-yellow-400 fill-yellow-400" />
          <span className="text-xs font-semibold text-gray-700">{product.rating}</span>
          <span className="text-xs text-gray-400">({product.soldCount} مبيعاً)</span>
        </div>

        <div className="flex items-center justify-between mt-auto">
          {/* Price */}
          <div>
            <span className="text-xl font-black text-primary-700">{finalPrice.toFixed(2)}</span>
            <span className="text-xs text-gray-500 mr-1">د.أ</span>
            {hasDiscount && (
              <div className="text-xs text-gray-400 line-through">{product.price} د.أ</div>
            )}
          </div>

          {/* Add to cart */}
          <button
            onClick={() => addItem(product)}
            disabled={product.stock === 0}
            className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white p-2.5 rounded-xl transition-all active:scale-95 shadow-md shadow-primary-600/20"
            title="أضف للسلة"
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
