import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Calendar, ChevronRight, Refrigerator, Scale, Store } from 'lucide-react'
import { PriceTag } from '@/components/catalog/price-tag'
import { ProduceCard } from '@/components/catalog/produce-card'
import { AddToBasketDetail } from '@/components/basket/add-to-basket'
import { getProductBySlug, getCatalogProducts } from '@/lib/products'
import { getPublicAvailability } from '@/lib/product-types'
import { getProductStory } from '@/lib/product-story'
import { getProductPricing } from '@/lib/pricing'
import { PRODUCT_PLACEHOLDER } from '@/lib/product-image'
import { whatsappHref } from '@/lib/contact-links'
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
    title: `${product.name} — Order Fresh | DOFVICTO`,
    description:
      product.description ??
      `Order fresh ${product.name} from DOFVICTO Limited — supermarket, wholesale and home supply in Kenya.`,
    path: `/produce/${slug}`,
    image: product.imageUrl ?? undefined,
  })
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params
  const [product, allProducts] = await Promise.all([getProductBySlug(slug), getCatalogProducts()])
  if (!product) notFound()

  const availability = getPublicAvailability(product.stockQty, product.reorderLevel)
  const story = getProductStory(product)
  const pricing = getProductPricing(product.unitPrice, product.wholesalePrice, product.unit)
  const imageSrc = product.imageUrl || PRODUCT_PLACEHOLDER
  const waLink = whatsappHref(
    `Hello DOFVICTO, I'm interested in ${product.name}. Please share price and availability.`,
  )

  const others = allProducts.filter((p) => p.slug !== product.slug)
  const related = [
    ...others.filter((p) => p.categorySlug === product.categorySlug),
    ...others.filter((p) => p.categorySlug !== product.categorySlug),
  ].slice(0, 4)

  const facts = [
    { icon: Scale, label: `Sold per ${product.unit}${product.grade ? ` · Grade ${product.grade}` : ''}` },
    { icon: Calendar, label: story.seasonality },
    { icon: Refrigerator, label: story.storageTip },
  ]

  return (
    <>
      <JsonLd
        data={productJsonLd({
          name: product.name,
          description: product.description,
          slug: product.slug,
          image: product.imageUrl,
          unit: product.unit,
          price: pricing.retail ?? pricing.wholesale,
        })}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 md:pb-16 md:pt-8">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <ol className="flex items-center gap-1">
              <li>
                <Link href="/produce" className="hover:text-primary">
                  Produce
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="truncate font-medium text-foreground" aria-current="page">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-3xl border border-border/70 bg-white sm:aspect-square sm:max-w-lg lg:max-w-none">
              <Image
                src={imageSrc}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 45vw"
                className="object-contain p-4 sm:p-10"
              />
              {availability === 'limited' && (
                <span className="absolute left-4 top-4 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-900">
                  Limited this week
                </span>
              )}
            </div>

            <div className="flex flex-col gap-4 sm:gap-5 lg:py-4">
              <div className="space-y-2">
                {product.categoryName && (
                  <Link
                    href={product.categorySlug ? `/produce?category=${product.categorySlug}` : '/produce'}
                    className="-mx-1 inline-flex min-h-10 items-center px-1 text-xs font-semibold uppercase tracking-wider text-leaf hover:underline"
                  >
                    {product.categoryName}
                  </Link>
                )}
                <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                  {product.name}
                </h1>
                {product.description && <p className="text-base text-muted-foreground">{product.description}</p>}
              </div>

              <PriceTag
                unitPrice={product.unitPrice}
                wholesalePrice={product.wholesalePrice}
                unit={product.unit}
                size="lg"
              />

              <AddToBasketDetail
                product={{ slug: product.slug, name: product.name, unit: product.unit, imageUrl: product.imageUrl }}
                whatsappHref={waLink}
              />

              <ul className="space-y-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
                {facts.map((fact) => (
                  <li key={fact.label} className="flex items-start gap-2.5">
                    <fact.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{fact.label}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/wholesale"
                className="group flex items-center gap-3 rounded-2xl border border-border bg-secondary/40 p-4 transition-colors hover:border-primary/30"
              >
                <Store className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="flex-1 text-sm">
                  <span className="font-semibold text-foreground">Supplying a supermarket or hotel?</span>{' '}
                  <span className="text-muted-foreground">Get weekly volume pricing.</span>
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-border/70 bg-secondary/30" aria-labelledby="related-heading">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 id="related-heading" className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                Add to your order
              </h2>
              <Link href="/produce" className="-my-2 inline-flex min-h-10 items-center text-sm font-semibold text-primary hover:underline">
                See all
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {related.map((item) => (
                <li key={item.id} className="flex">
                  <ProduceCard product={item} orderable className="w-full" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
