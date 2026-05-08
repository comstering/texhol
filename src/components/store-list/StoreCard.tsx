import Image from 'next/image';
import Link from 'next/link';
import type { Store } from '@/lib/graphql/types';

/**
 * Store 카드 컴포넌트
 * Fragment로 필요한 데이터만 정의하고, 실제 호출은 부모에서 수행
 */

export interface StoreCardProps {
  store: Pick<Store, 'id' | 'name' | 'location' | 'imageUrl'>;
}

export function StoreCard({ store }: StoreCardProps) {
  return (
    <div className="card card-hover overflow-hidden group">
      {/* Store Image */}
      <div className="relative h-48 overflow-hidden">
        <Image
          src={store.imageUrl}
          alt={store.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          unoptimized
        />
      </div>

      {/* Store Info */}
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-xl font-bold mb-1">{store.name}</h3>
          <p className="text-sm text-text-secondary">{store.location}</p>
        </div>

        {/* Enter Button */}
        <Link
          href={`/store/${store.id}`}
          className="block w-full py-3 bg-white text-brand-black text-center font-medium rounded-lg hover:bg-white/90 transition-colors"
        >
          지점 들어가기
        </Link>
      </div>
    </div>
  );
}
