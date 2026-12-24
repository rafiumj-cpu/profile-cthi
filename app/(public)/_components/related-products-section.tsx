import {
  ProductCard,
  type ProductCardValue,
} from "@/app/(public)/produk/_components/product-card"

export function RelatedProductsSection({
  products,
}: {
  products: ProductCardValue[]
}) {
  if (!products.length) return null

  return (
    <section className="bg-surface-subtle py-8 sm:py-10">
      <div className="mx-auto w-full max-w-4xl space-y-5 px-4 sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-[0.17em] text-primary uppercase">
            Rekomendasi Pilihan
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-text sm:text-2xl">
            Produk terkait
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {products.map((product) => (
            <ProductCard
              compact
              headingLevel="h3"
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
