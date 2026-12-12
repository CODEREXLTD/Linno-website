import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="wrap page-intro" style={{ paddingBottom: 140 }}>
      <p className="hand tilt" style={{ fontSize: 32 }}>
        oops, wrong turn
      </p>
      <h1 className="display display-xl">We couldn&apos;t find that page.</h1>
      <p className="lead">It may have moved, or the link has a typo.</p>
      <div className="btn-row" style={{ marginTop: 40 }}>
        <Link href="/" className="btn btn-primary">
          Back to the homepage
        </Link>
        <Link href="/contact" className="btn btn-outline">
          Talk to a human
        </Link>
      </div>
    </section>
  )
}
