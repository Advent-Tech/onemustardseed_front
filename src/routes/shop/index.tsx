import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Star, Search, Tag, Shirt, Book, ExternalLink, ShoppingBag, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { mediaUrl, API_URL } from "@/lib/api";

export const Route = createFileRoute("/shop/")({
  component: ShopLandingPage,
});

const CATEGORIES = [
  { id: "all", label: "All Collections", icon: Tag },
  { id: "books", label: "Books", icon: Book },
  { id: "apparel", label: "Apparel", icon: Shirt },
];

function ShopLandingPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_URL}/products`);
        const data = await res.json();
        if (data && data.success && Array.isArray(data.data)) {
          setProducts(data.data);
        } else if (Array.isArray(data)) {
          setProducts(data);
        }
      } catch (error) {
        console.error("Failed to fetch products", error);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchesTab = activeTab === "all" || p.category === activeTab;
    const matchesSearch = p.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="bg-background min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-grow pt-24">
        {/* Hero: a premium, gold-lit "boutique" feel — forest-night with light beams, no more generic stock footage */}
        <section className="aura relative isolate overflow-hidden bg-forest-night py-28 text-cream">
          {/* Soft gold spotlights standing in for shop-window lighting */}
          <div aria-hidden className="absolute left-[12%] top-0 h-[36rem] w-40 -rotate-6 bg-gradient-to-b from-gold/25 via-gold/5 to-transparent blur-2xl" />
          <div aria-hidden className="absolute right-[18%] top-0 h-[30rem] w-32 rotate-6 bg-gradient-to-b from-gold/20 via-gold/5 to-transparent blur-2xl" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-forest-night to-transparent" />
          {/* A faint row of shelf-like product glyphs */}
          <div aria-hidden className="absolute inset-x-0 bottom-10 flex justify-center gap-10 opacity-[0.07] sm:gap-16">
            {[Book, Shirt, Tag, ShoppingBag, Book, Shirt].map((Icon, i) => (
              <Icon key={i} className="h-16 w-16 text-cream sm:h-24 sm:w-24" />
            ))}
          </div>

          <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 text-center">
            <span className="eyebrow"><ShoppingBag className="h-3.5 w-3.5" /> Supporting the Mission</span>

            <h1 className="mt-6 font-display text-6xl font-light tracking-tight sm:text-8xl">
              The OMS <span className="italic text-gold">Store</span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-lg font-light leading-relaxed text-cream/70 sm:text-xl">
              Discover our curated collections on Amazon and Etsy. Every purchase helps us create more faith-building content for the next generation.
            </p>

            <div className="mt-12 w-full max-w-xl">
              <div className="relative flex items-center rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-md transition-all focus-within:ring-2 focus-within:ring-gold/30">
                <Search className="ml-4 h-5 w-5 text-cream/30" />
                <input
                  type="text"
                  aria-label="Search the collections" placeholder="Search the collections..."
                  className="flex-1 bg-transparent px-4 py-3 text-sm focus:outline-none placeholder:text-cream/30"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        

        {/* Categories Bar */}
        <section className="sticky top-24 z-40 bg-background/80 backdrop-blur-md border-b border-border py-4">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-6 sm:justify-center sm:gap-6 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`group flex items-center gap-2.5 px-6 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all ${activeTab === cat.id
                  ? "bg-forest-deep text-white shadow-lg shadow-forest-deep/20"
                  : "text-muted-foreground hover:text-cream hover:bg-muted/50"
                  }`}
              >
                <cat.icon className={`h-3.5 w-3.5 transition-colors ${activeTab === cat.id ? "text-gold" : "text-muted-foreground group-hover:text-cream"}`} />
                {cat.label}
              </button>
            ))}
          </div>
        </section>

        {/* Product Grid */}
        <section className="py-24 bg-background">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex items-end justify-between mb-16 border-b border-border pb-8">
              <div>
                <h2 className="font-display text-4xl font-medium text-foreground">Our <span className="italic text-primary">Resources</span></h2>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">Premium Christian Resources</p>
              </div>
              <div className="text-xs font-bold text-muted-foreground">{filteredProducts.length} Results</div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <div
                    key={product._id}
                    className="group flex flex-col relative"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[2.5rem] bg-muted shadow-card transition-all duration-700 group-hover:-translate-y-3 group-hover:shadow-elevated">
                      <img
                        src={mediaUrl(product.image)}
                        alt={product.title}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800"; }}
                      />

                      {/* Marketplace Badge */}
                      <div className="absolute top-6 left-6">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur shadow-sm border border-white/20">
                          <ShoppingBag className="w-3 h-3 text-gold" />
                          <span className="text-[9px] font-black uppercase tracking-widest text-cream">{product.storeName || "Store"}</span>
                        </div>
                      </div>

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                      <div className="absolute inset-x-6 bottom-6 flex flex-col gap-3 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 delay-75">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-white">${(Number(product.price) || 0).toFixed(2)}</span>
                          <div className="flex items-center gap-1 text-gold">
                            <Star className="h-3 w-3 fill-current" />
                            <span className="text-[10px] font-bold text-white/80">{product.rating || 5}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 w-full">
                          {product.externalLink && product.externalLink !== "#" ? (
                            <a
                              href={product.externalLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 py-4 rounded-2xl bg-gold text-forest-deep text-[10px] font-bold uppercase tracking-[0.2em] text-center shadow-lg transition-transform hover:bg-gold/90 flex items-center justify-center gap-2 active:scale-95"
                            >
                              <ExternalLink className="w-3 h-3" /> Buy Now
                            </a>
                          ) : (
                            <span className="flex-1 py-4 rounded-2xl bg-white/10 text-white/40 text-[10px] font-bold uppercase tracking-[0.2em] text-center cursor-not-allowed">
                              Coming Soon
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 px-2 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-primary/60">{product.category}</span>
                        <div className="h-1 w-8 bg-border rounded-full transition-all group-hover:w-12 group-hover:bg-gold" />
                      </div>
                      <h3 className="font-display text-2xl font-medium text-foreground group-hover:text-primary transition-colors">{product.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{product.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center border-2 border-dashed border-border rounded-[3rem]">
                <p className="text-muted-foreground italic">No products match your current filters.</p>
                <button
                  onClick={() => { setActiveTab("all"); setSearchQuery(""); }}
                  className="mt-4 text-sm font-bold text-primary uppercase tracking-widest hover:underline"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
