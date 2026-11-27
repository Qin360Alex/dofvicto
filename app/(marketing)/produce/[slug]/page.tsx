import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { ProductStoryPanel } from '@/components/marketing/product-story-panel'
import { ProductPrice } from '@/components/catalog/product-price'
import { ProductDetailActions } from '@/components/catalog/product-detail-actions'
import { StockBadge } from '@/components/catalog/stock-badge'
import { ProduceCard } from '@/components/catalog/produce-card'
import { getProductBySlug, getCatalogProducts } from '@/lib/products'
import { getStockStatus } from '@/lib/product-types'
import { getProductStory } from '@/lib/product-story'
import { PRODUCT_PLACEHOLDER } from '@/lib/product-image'
import { JsonLd } from '@/components/seo/json-ld'
import { buildPageMetadata, productJsonLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Product not found — DOFVICTO' }

  return buildPageMetadata({
    title: `${product.name} — DOFVICTO Fresh Produce`,
    description:
      product.description ??
      `Order ${product.name} from DOFVICTO Limited. Fresh Kenyan produce with retail and wholesale supply.`,
    path: `/produce/${slug}`,
    image: product.imageUrl ?? undefined,
  })
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const status = getStockStatus(product.stockQty, product.reorderLevel)
  const inStock = status !== 'out_of_stock'
  const story = getProductStory(product)
  const imageSrc = product.imageUrl || PRODUCT_PLACEHOLDER

  const allProducts = await getCatalogProducts()
  const related = allProducts
    .filter((p) => p.slug !== product.slug && p.categorySlug === product.categorySlug)
    .slice(0, 4)

  return (
    <>
      <JsonLd
        data={productJsonLd({
          name: product.name,
          description: product.description,
          slug: product.slug,
          image: product.imageUrl,
          unit: product.unit,
        })}
      />
      <PageHero
        compact
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Produce', href: '/produce' },
          { label: product.name },
        ]}
        eyebrow={product.categoryName ?? 'Fresh produce'}
        title={product.name}
        description={product.description ?? undefined}
      />

      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
          <Link
            href="/produce"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to catalog
          </Link>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-secondary/40 to-primary/5 shadow-lg">
              <Image
                src={imageSrc}
                alt={product.name}
                width={800}
                height={800}
                className="aspect-square w-full object-cover"
                priority
              />
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <StockBadge status={status} className="text-xs" />
                {product.grade && (
                  <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                    Grade {product.grade}
                  </span>
                )}
                {product.categoryName && (
                  <span className="rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-medium text-primary">
                    {product.categoryName}
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card p-6">
                <h2 className="mb-4 font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Pricing
                </h2>
                <ProductPrice
                  unitPrice={product.unitPrice}
                  wholesalePrice={product.wholesalePrice}
                  unit={product.unit}
                  variant="detail"
                  highlight="both"
                />
              </div>

              <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-border bg-secondary/20 p-5 text-sm">
                <div>
                  <dt className="text-muted-foreground">Unit</dt>
                  <dd className="mt-0.5 font-medium text-foreground">{product.unit}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Availability</dt>
                  <dd className="mt-0.5 font-medium text-foreground capitalize">
                    {status.replace('_', ' ')}
                  </dd>
                </div>
              </dl>

              <ProductStoryPanel story={story} />

              <ProductDetailActions productName={product.name} inStock={inStock} />

              <p className="text-sm leading-relaxed text-muted-foreground">
                Buying for home or a small shop?{' '}
                <Link href="/retail" className="font-medium text-primary underline-offset-4 hover:underline">
                  See retail options
                </Link>
                . Need contract supply or export volumes?{' '}
                <Link href="/wholesale" className="font-medium text-primary underline-offset-4 hover:underline">
                  Wholesale solutions
                </Link>{' '}
                or contact sales directly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-secondary/20">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <h2 className="mb-8 font-heading text-2xl font-semibold tracking-tight text-foreground">
              More {product.categoryName?.toLowerCase() ?? 'produce'}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {related.map((item) => (
                <ProduceCard key={item.id} product={item} size="sm" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
