import Link from "next/link";
import Image from "next/image";
import Header from "@/components/layout/Header";
import { MOCK_STORES } from "@/config/mock-data";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_STORES.map((store) => (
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

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {store.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-white/5 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Enter Button */}
                <Link
                  href={`/store/${store.id}`}
                  className="block w-full py-3 bg-white text-bg-primary text-center font-medium rounded-lg hover:bg-white/90 transition-colors"
                >
                  지점 들어가기
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
