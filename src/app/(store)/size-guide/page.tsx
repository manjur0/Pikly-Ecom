import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Size Guide",
  description: "Detailed Pikly garment measurements in inches for Men's, Women's, and Children's collections.",
};

export default function SizeGuidePage() {
  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
            <span className="size-1.5 rounded-full bg-black" aria-hidden />
            Fit &amp; Measurements
          </span>
          <h1 className="mt-4 font-heading text-4xl font-medium tracking-tight">
            Size Guide
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Garment measurements in inches. If you prefer a relaxed drape, stay
            true to size; size down for a closer fit.
          </p>
        </div>

        <section className="overflow-hidden rounded-2xl bg-white p-6 ring-1 ring-border">
          <h2 className="font-heading text-xl font-medium">Tops, Shirts &amp; Outerwear</h2>
          <div className="mt-4 overflow-x-auto text-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2.5">Size</th>
                  <th className="py-2.5">Chest</th>
                  <th className="py-2.5">Length</th>
                  <th className="py-2.5">Shoulder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                <tr><td className="py-3 font-medium">S</td><td>38–40&quot;</td><td>27&quot;</td><td>17.5&quot;</td></tr>
                <tr><td className="py-3 font-medium">M</td><td>40–42&quot;</td><td>28&quot;</td><td>18.5&quot;</td></tr>
                <tr><td className="py-3 font-medium">L</td><td>42–44&quot;</td><td>29&quot;</td><td>19.5&quot;</td></tr>
                <tr><td className="py-3 font-medium">XL</td><td>44–46&quot;</td><td>30&quot;</td><td>20.5&quot;</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl bg-white p-6 ring-1 ring-border">
          <h2 className="font-heading text-xl font-medium">Trousers &amp; Chinos</h2>
          <div className="mt-4 overflow-x-auto text-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2.5">Size</th>
                  <th className="py-2.5">Waist</th>
                  <th className="py-2.5">Outseam</th>
                  <th className="py-2.5">Hip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                <tr><td className="py-3 font-medium">S</td><td>29–30&quot;</td><td>39&quot;</td><td>38&quot;</td></tr>
                <tr><td className="py-3 font-medium">M</td><td>31–32&quot;</td><td>40&quot;</td><td>40&quot;</td></tr>
                <tr><td className="py-3 font-medium">L</td><td>33–34&quot;</td><td>41&quot;</td><td>42&quot;</td></tr>
                <tr><td className="py-3 font-medium">XL</td><td>35–36&quot;</td><td>41.5&quot;</td><td>44&quot;</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
