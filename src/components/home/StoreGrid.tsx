import Link from "next/link";
import Image from "next/image";
import type { Store } from "@/lib/graphql/types";

export interface StoreGridProps {
  stores: Array<Pick<Store, 'id' | 'name' | 'location' | 'imageUrl'>>;
}

export function StoreGrid({ stores }: StoreGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stores.map((store) => (
        <div
          key={store.id}
          className="card card-hover overflow-hidden group"
        >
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
      ))}
    </div>
  );
}
