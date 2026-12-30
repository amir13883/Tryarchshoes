import { Link } from 'react-router-dom'
import { LogoArtwork } from '../components/brand/Logo'
import Reveal from '../components/ui/Reveal'
import { editorial, responsive } from '../utils/images'

const MILESTONES = [
  ['1987', 'Founded in a small workshop with three artisans and a single wooden last.'],
  ['1998', 'Our first Goodyear-welted collection; the Aurelio monk strap is born.'],
  ['2009', 'Opening of the Milan flagship on Via della Spiga.'],
  ['2018', 'Launch of womenswear, designed in-house by Elena Varga.'],
  ['2026', 'Forty artisans, four boutiques — still made by hand, one pair at a time.'],
]

export default function About() {
  return (
    <>
      {/* Hero */}
      <section className="container-luxe grid items-end gap-10 pt-10 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-16 lg:pb-28">
        <div className="lg:col-span-6">
          <p className="eyebrow animate-fade-up">Our story</p>
          <h1 className="heading-xl mt-6 animate-fade-up [animation-delay:80ms]">
            A house built
            <br />
            on <em>patience</em>
          </h1>
          <p className="mt-8 max-w-lg animate-fade-up text-[15px] leading-relaxed text-charcoal/75 [animation-delay:160ms]">
            TRIARCH began in 1987 with a simple conviction: that the finest shoes are not designed on a screen but shaped by hand, over days, by
            people who have spent their lives learning to read leather. Nearly four decades later, that conviction has not changed.
          </p>
        </div>
        <div className="grid grid-cols-5 gap-4 lg:col-span-6">
          <img {...responsive(editorial('atelier-stitching'), '(min-width: 1024px) 30vw, 60vw')} alt="A shoemaker hand-stitching a sole beside wooden lasts" fetchPriority="high" className="col-span-3 aspect-[3/4] w-full animate-fade-in object-cover object-[32%_50%]" />
          <img {...responsive(editorial('new-burnished-oxford'), '(min-width: 1024px) 20vw, 40vw')} alt="Hand-burnished cap-toe oxford" className="col-span-2 mt-24 aspect-[3/4] w-full animate-fade-in object-cover object-[45%_50%] [animation-delay:200ms]" />
        </div>
      </section>

      {/* The mark */}
      <section className="bg-charcoal py-24 text-ivory lg:py-32">
        <div className="container-luxe grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="flex justify-center">
            <LogoArtwork className="w-full max-w-md" />
          </Reveal>
          <Reveal delay={120}>
            <p className="text-[11px] tracking-[0.32em] text-gold-light uppercase">The mark</p>
            <h2 className="heading-lg mt-5">Three pillars. One standard.</h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ivory/70">
              Our emblem rises from three pillars — <em>material</em>, <em>method</em> and <em>maker</em> — framed by wings that carry the wearer
              forward. Every pair we make must honour all three: the finest hides, time-proven construction, and the hands of an artisan who signs
              the inside of each shoe.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="container-luxe py-24 lg:py-32">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">What we believe</p>
          <h2 className="heading-lg mt-5">
            Fewer, <em>better</em>, longer
          </h2>
        </Reveal>
        <div className="mt-16 grid gap-12 md:grid-cols-3">
          {[
            ['Material', 'We buy hides directly from family-run tanneries in Italy and France and reject more than we accept. Character is welcome; compromise is not.'],
            ['Method', 'Goodyear welting, hand-lasting and hand-finishing take time. They also make a shoe that can be resoled again and again — for decades.'],
            ['Maker', 'Each pair passes through more than twenty pairs of hands. Our artisans are trained for years before they finish a shoe alone.'],
          ].map(([title, text], i) => (
            <Reveal key={title} delay={i * 120} className="border-t border-charcoal pt-8">
              <span className="font-display text-5xl font-light text-bronze">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-4 font-display text-3xl font-light">{title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/75">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Craft */}
      <section id="craft" className="scroll-mt-24 bg-white py-24 lg:py-32">
        <div className="container-luxe grid gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-5">
            <img {...responsive(editorial('men-oxfords-stone'), '(min-width: 1024px) 40vw, 100vw')} alt="Finished tan derbies resting on stone" loading="lazy" className="aspect-[4/5] w-full object-cover" />
          </Reveal>
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">Inside the atelier</p>
              <h2 className="heading-lg mt-5">
                Two hundred steps,
                <br />
                <em>eight weeks</em>, one pair
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-10 sm:grid-cols-2">
              {[
                ['Clicking', 'Patterns are cut by hand from each hide, avoiding every flaw and following the grain.'],
                ['Closing', 'The upper is stitched together, often with more than 1,500 individual stitches.'],
                ['Lasting', 'Leather is stretched over our wooden lasts and left to rest so it holds its form.'],
                ['Welting', 'A strip of leather is stitched to upper and insole — the heart of a resoleable shoe.'],
                ['Finishing', 'Edges are inked, soles burnished and patinas built up in thin, hand-applied layers.'],
                ['Inspection', 'Every pair is examined, signed by its maker and wrapped by hand in our atelier.'],
              ].map(([title, text], i) => (
                <Reveal key={title} delay={(i % 2) * 100}>
                  <p className="text-[11px] tracking-[0.26em] text-bronze uppercase">Step {String(i + 1).padStart(2, '0')}</p>
                  <h3 className="mt-2 font-display text-2xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/75">{text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="border-y border-greige">
        <div className="container-luxe grid grid-cols-2 divide-greige py-16 text-center lg:grid-cols-4 lg:divide-x">
          {[
            ['1987', 'Year founded'],
            ['40', 'Master artisans'],
            ['200+', 'Steps per pair'],
            ['∞', 'Resoles possible'],
          ].map(([n, l]) => (
            <div key={l} className="py-6">
              <p className="font-display text-6xl font-light">{n}</p>
              <p className="eyebrow mt-3">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="container-luxe py-24 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">Heritage</p>
            <h2 className="heading-lg mt-5">
              Nearly four
              <br />
              <em>decades</em>
            </h2>
          </Reveal>
          <ol className="lg:col-span-8">
            {MILESTONES.map(([year, text], i) => (
              <Reveal as="li" key={year} delay={i * 80} className="grid grid-cols-[100px_1fr] gap-6 border-t border-greige py-7 sm:grid-cols-[160px_1fr]">
                <span className="font-display text-4xl font-light text-bronze">{year}</span>
                <p className="pt-2 text-[15px] leading-relaxed text-charcoal/80">{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <img {...responsive(editorial('atelier-lasts'))} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-ink/45" />
        <Reveal className="container-luxe relative py-28 text-center text-ivory lg:py-40">
          <h2 className="heading-lg">Visit the atelier</h2>
          <p className="mx-auto mt-5 max-w-md text-[15px] text-ivory/80">
            Book a private fitting at one of our boutiques, or speak with our client services team.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/contact#boutiques" className="btn btn-light">
              Find a boutique
            </Link>
            <Link to="/shop" className="btn btn-outline-light">
              Shop the collection
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  )
}
