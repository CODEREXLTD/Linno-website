/**
 * Fills an empty database with the V3 design's content and the real photos from /public/images.
 *
 *   pnpm seed                 # only runs when there are no pages yet
 *   SEED_FORCE=1 pnpm seed    # wipes pages, products, team, jobs and media first
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import type { Page } from '../payload-types'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const repoImages = path.resolve(dirname, '../../../public/images')
const seedAssets = path.resolve(dirname, '../../seed-assets')

type Layout = NonNullable<Page['layout']>

const run = async () => {
  const payload = await getPayload({ config })
  // Seeding should not start dozens of site builds.
  const context = { skipRebuild: true }

  const { totalDocs } = await payload.count({ collection: 'pages' })
  if (totalDocs > 0 && !process.env.SEED_FORCE) {
    payload.logger.info('Pages already exist, skipping seed. Set SEED_FORCE=1 to start over.')
    process.exit(0)
  }
  if (process.env.SEED_FORCE) {
    for (const collection of ['pages', 'products', 'jobs', 'team', 'media'] as const) {
      await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true })
    }
  }

  const upload = makeUploader(payload)

  /* ---------- Photos ---------- */
  payload.logger.info('Uploading photos…')
  const img = {
    logo: await upload(path.join(seedAssets, 'linno-logo.svg'), 'Linno logo'),
    logoDark: await upload(path.join(seedAssets, 'linno-logo-dark.svg'), 'Linno logo, light version for dark backgrounds'),
    teamWhole: await upload('family-v2.jpg', 'The whole Linno team standing together in the Dhaka office'),
    teamDinner: await upload('linno-gallery-item1.webp', 'The Linno team gathered around tables at a team dinner'),
    cake: await upload('linno-gallery-item2.webp', 'Team members celebrating with a cake'),
    eating: await upload('linno-gallery-item3.webp', 'Food and drinks shared at the office'),
    learningCircle: await upload('linno-gallery-item4.webp', 'Team sitting in a circle on the green carpet with laptops'),
    office: await upload('home-hero-image2.webp', 'The Linno office with bookshelves and desks'),
    standup: await upload('about1.jpg', 'Team meeting around a big table with a screen'),
    meeting: await upload('about2.jpg', 'A teammate presenting to colleagues'),
    meetingTall: await upload('why-work-at-linno-image-lg.webp', 'Colleagues working together around a table'),
    vr: await upload('life-at-linno-image1.webp', 'A teammate trying a VR headset'),
    lunch: await upload('life-at-linno-image5.webp', 'Lunch boxes laid out on a table'),
    outing: await upload('linno-culture4.webp', 'The team in matching outfits on a company outing'),
    training: await upload('progress-is-earned-together.webp', 'A training session in the meeting room'),
    contact: await upload('home-hero-image1.webp', 'The team at work in the Dhaka office'),
    journey1: await upload('linno-journey-image1.webp', 'Early days at the office'),
    journey2: await upload('linno-journey-image2.webp', 'Building and testing products'),
    journey3: await upload('linno-journey-image3.webp', 'The team learning together'),
    journey4: await upload('linno-journey-image4.webp', 'A planning session at the whiteboard'),
    lincoln: await upload(
      path.join(seedAssets, 'lincoln-vivatech-portrait.jpg'),
      'Md Mazharul Islam (Lincoln), founder of Linno, at VivaTech',
    ),
    lincolnSpeaking: await upload(
      path.join(seedAssets, 'lincoln-vivatech-speaking.jpg'),
      'Lincoln speaking with a microphone at VivaTech',
    ),
    lincolnFace: await upload(path.join(seedAssets, 'lincoln-vivatech-face.jpg'), 'Lincoln smiling at VivaTech'),
  }

  /* ---------- Team ---------- */
  payload.logger.info('Adding the team…')
  const teamJson = JSON.parse(fs.readFileSync(path.resolve(dirname, '../../../src/data/team.json'), 'utf8')) as {
    name: string
    position: string
    image?: string
    department?: string[]
    status?: string
  }[]
  const teamIds: Record<string, number> = {}
  const facesIds: number[] = []
  for (const [i, m] of teamJson.entries()) {
    const photoFile = m.image?.replace('/images/', '')
    const photo =
      m.name === 'Lincoln Islam'
        ? img.lincoln
        : photoFile && fs.existsSync(path.join(repoImages, photoFile))
          ? await upload(photoFile, `Portrait of ${m.name}`)
          : undefined
    const doc = await payload.create({
      collection: 'team',
      overrideAccess: true,
      context,
      data: {
        name: m.name,
        nickname: m.name === 'Lincoln Islam' ? 'Lincoln' : undefined,
        role: m.position,
        photo,
        department: (m.department ?? []).filter((d) =>
          ['leadership', 'engineering', 'design', 'marketing', 'support', 'operations', 'financial'].includes(d),
        ) as never,
        order: i + 1,
        active: m.status !== 'inactive',
      },
    })
    teamIds[m.name] = doc.id
    if (photo && m.name !== 'Lincoln Islam') facesIds.push(doc.id)
  }
  const faces = Object.values(teamIds).slice(1, 4)

  /* ---------- Products ---------- */
  payload.logger.info('Adding products…')
  const products = [
    ['LinCoach', 'linno', 'An AI-powered business platform for well-being coaches.', 'the problem: great coaches, busy admin', 'An AI-powered business platform for well-being coaches, so they can spend less time running the business and more time with their clients.', '/contact', 'Talk to us'],
    ['Linview', 'linno', 'See and share real spaces online, like you are standing in them.', 'the problem: photos aren\'t the whole picture', 'Linview helps businesses show their spaces online in a way that feels like being there, so customers can explore before they visit.', '/contact', 'Talk to us'],
    ['LinChannel', 'linno', 'Sell on every channel and see where your profit really comes from.', 'the problem: selling everywhere, profit nowhere', 'An AI-assisted multichannel selling platform for WooCommerce and Shopify stores. It connects your sales data, finds where you are losing profit and suggests what to fix, acting only when you approve.', '/contact', 'Join the pilot'],
    ['WPFunnels', 'wpfunnels', 'Turn visitors into buyers with drag-and-drop sales funnels.', "the problem: visitors who don't buy", 'A drag-and-drop funnel builder for WordPress. Landing pages, checkouts, upsells and downsells, with A/B testing and analytics to see what works.', 'https://getwpfunnels.com', 'Visit WPFunnels'],
    ['Mail Mint', 'wpfunnels', 'Email marketing and automation, right inside WordPress.', 'the problem: too much busywork', 'Email marketing and automation for WordPress and WooCommerce. Campaigns, contact management and abandoned-cart flows, without leaving your dashboard.', 'https://getwpfunnels.com', 'Learn more'],
    ['Creator LMS', 'wpfunnels', 'Build and sell online courses your students will finish.', 'the problem: great teachers, clunky tools', 'Build and sell online courses in WordPress, with quizzes, progress tracking, gamification and AI-powered course tools.', 'https://creatorlms.net', 'Visit Creator LMS'],
    ['Product Feed Manager', 'rextheme', 'Show your products on Google, Facebook, TikTok and 100+ marketplaces.', 'the problem: products nobody sees', 'Send your WooCommerce catalogue to Google Shopping, Facebook, TikTok and 100+ marketplaces, with filters, scheduling and auto-sync.', 'https://rextheme.com', 'Visit RexTheme'],
    ['Cart Lift', 'rextheme', 'Bring back shoppers who almost bought, on WooCommerce and EDD.', 'the problem: so close to a sale', 'Win back lost WooCommerce and EDD sales with automated cart-recovery emails, pop-ups, coupons and revenue tracking.', 'https://rextheme.com', 'Learn more'],
    ['WPVR', 'rextheme', 'Let people walk through a home, hotel or school in 360°.', "the problem: photos aren't enough", '360° virtual tours in WordPress for real estate, hotels and schools, with floor plans, hotspots and support for VR headsets and phones.', 'https://rextheme.com', 'Learn more'],
  ] as const
  for (const [i, [name, brand, oneLiner, problem, description, url, buttonLabel]] of products.entries()) {
    await payload.create({
      collection: 'products',
      overrideAccess: true,
      context,
      data: {
        name,
        brand,
        oneLiner,
        problem,
        description,
        url,
        buttonLabel,
        badge: brand === 'linno' ? 'New' : undefined,
        order: i + 1,
      },
    })
  }

  /* ---------- Open roles (from the current site) ---------- */
  payload.logger.info('Adding open roles…')
  const jobsJson = JSON.parse(fs.readFileSync(path.resolve(dirname, '../../../src/data/jobs.json'), 'utf8')) as {
    title: string
    category?: string
    location?: string
    type?: string
    level?: string
    buttonLink: string
    status?: string
  }[]
  for (const [i, j] of jobsJson.entries()) {
    await payload.create({
      collection: 'jobs',
      overrideAccess: true,
      context,
      data: {
        title: j.title,
        team: j.category,
        location: /remote/i.test(j.location ?? '') ? 'remote' : 'onsite',
        type: /part/i.test(j.type ?? '') ? 'parttime' : 'fulltime',
        level: j.level,
        applyUrl: j.buttonLink,
        order: i + 1,
        _status: j.status === 'publish' ? 'published' : 'draft',
      },
    })
  }

  /* ---------- Pages ---------- */
  payload.logger.info('Building pages…')
  const page = (title: string, slug: string, layout: Layout, description?: string) =>
    payload.create({
      collection: 'pages',
      overrideAccess: true,
      context,
      data: { title, slug, layout, _status: 'published', meta: { description } },
    })

  await page(
    'Home',
    'home',
    [
      {
        blockType: 'heroCollage',
        showClock: true,
        eyebrow: "psst, we're real people",
        heading: "We're 30+ *humans* building software for 50,000 businesses.",
        body: 'From our fourth office in Dhaka we make WordPress and SaaS products like WPFunnels, Mail Mint and LinCoach, used in more than 50 countries.',
        buttons: [
          { label: 'See what we make', url: '/products', style: 'primary' },
          { label: 'Meet the team', url: '/about', style: 'outline' },
        ],
        photos: [
          { image: img.teamWhole, caption: 'the whole crew', mat: 'white' },
          { image: img.standup, caption: 'standup', mat: 'blue' },
          { image: img.vr, caption: 'testing in VR', mat: 'green' },
          { image: img.learningCircle, caption: 'learning circle', mat: 'violet' },
          { image: img.cake, caption: 'cake, again', mat: 'peach' },
          { image: img.lunch, caption: 'lunch time', mat: 'indigo' },
        ],
        pointerNote: "that's us!",
        faces: facesIds.slice(0, 6),
        facesNote: 'say hi, we read every email',
        ticker: [
          'LinCoach',
          'Linview',
          'LinChannel',
          'WPFunnels',
          'Mail Mint',
          'Creator LMS',
          'Product Feed Manager',
          'Cart Lift',
          'WPVR',
        ].map((text) => ({ text })),
      },
      {
        blockType: 'inlinePhotoSentence',
        parts: [
          { kind: 'text', text: 'We make software that helps' },
          { kind: 'photo' },
          { kind: 'text', text: 'shop owners,' },
          { kind: 'photo' },
          { kind: 'text', text: 'creators,' },
          { kind: 'photo' },
          { kind: 'text', text: 'coaches and teachers' },
          { kind: 'underline', text: 'grow a little every day.' },
        ],
        note: 'for more than twelve years, now from our fourth office in Panthapath',
      },
      {
        blockType: 'bigNumbers',
        items: [
          { value: '50k', suffix: '+', caption: 'people using our stuff' },
          { value: '50', suffix: '+', caption: 'countries, and counting' },
          { value: '13', suffix: '+', caption: 'products shipped' },
          { value: '12', suffix: '+', caption: 'years of coffee and code' },
        ],
      },
      {
        blockType: 'photoWall',
        heading: 'A day at Linno.',
        intro: 'No stock photos here. These are the people who write the code, answer your emails and ship every update.',
        background: 'paper',
        photos: [
          { image: img.standup, caption: 'morning standup', size: 'large' },
          { image: img.vr, caption: 'testing in VR', size: 'small' },
          { image: img.meetingTall, caption: 'two heads, one bug', size: 'tall' },
          { image: img.lunch, caption: 'lunch is on us', size: 'small' },
          { image: img.learningCircle, caption: 'learning together', size: 'wide' },
          { image: img.cake, caption: 'any excuse for cake', size: 'wide' },
        ],
      },
      { blockType: 'productIndex', heading: 'What we make.', note: "each one started with a customer's problem", linkTo: '/products' },
      {
        blockType: 'founderLetter',
        photo: img.lincolnSpeaking,
        sticker: "hi, I'm Lincoln",
        eyebrow: 'A letter from our founder',
        lead: 'We started out building software for other companies, including GE and Hitachi. Along the way we kept meeting shop owners, creators and teachers with real problems and no good tools.',
        body: 'So in 2020 we went all in on our own products. Today our team in Dhaka builds for people in more than 50 countries. I want Linno to prove that world-class software can come from Bangladesh, and to be a place where good people do the best work of their lives.',
        signatureName: 'Md Mazharul Islam (Lincoln), Founder & CEO',
        showSignature: true,
      },
      {
        blockType: 'photoCTA',
        image: img.teamDinner,
        note: "psst, we're hiring",
        heading: 'Lunch is on us. So is the yearly trip.',
        body: 'Plus paid training, yearly salary reviews and a team that has your back.',
        buttons: [{ label: 'See open roles', url: '/careers', style: 'green' }],
      },
    ],
    'Linno builds WordPress and WooCommerce tools for shop owners, creators and teachers.',
  )

  await page(
    'Our story',
    'about',
    [
      {
        blockType: 'pageIntro',
        eyebrow: 'our story',
        heading: 'Twelve years. Four offices. *A lot of coffee.*',
        body: 'Linno is a team of makers, designers and developers in Dhaka. This is how a small studio turned into software used in more than 50 countries.',
        layout: 'stacked',
      },
      { blockType: 'photoCollage', main: img.teamDinner, topRight: img.office, bottomRight: img.cake },
      {
        blockType: 'timeline',
        heading: 'How we got here.',
        items: [
          { year: '2014', title: 'A small studio opens in Dhaka.', body: 'Appsrex starts out building web applications for clients. We learn by doing, and by listening.', image: img.journey1 },
          { year: '2019', title: 'We become CODEREX.', body: 'We build software for American clients, including GE and Hitachi, and start thinking about products of our own.', image: img.journey2 },
          { year: '2020', title: 'All in on products.', body: 'We stop taking client work and build WordPress and WooCommerce tools for the people we kept meeting. WPFunnels LLC follows in 2022.', image: img.journey3 },
          { year: 'Today', title: "We're Linno.", body: '30+ people, 13+ products and 50,000+ users in 50+ countries. Four offices later, still a lot of coffee.', note: "and we're just getting started", image: img.journey4 },
        ],
      },
      {
        blockType: 'statements',
        note: 'what we believe',
        items: [
          { text: 'Solve the real problem, not the shiny one.' },
          { text: 'Ideas come from anyone. Credit goes to everyone.' },
          { text: 'Get a little better every week.' },
          { text: 'Build at home. *Ship to the world.*' },
        ],
        footnote: 'We want to create good jobs in Bangladesh and show the world what our talent can do.',
      },
      {
        blockType: 'teamGrid',
        heading: 'The people.',
        note: 'the rest are probably in a meeting',
        show: 'all',
        buttons: [{ label: 'Become one of the faces', url: '/careers', style: 'dark' }],
        buttonNote: "we'd love to meet you",
      },
    ],
    'How a small studio in Dhaka became Linno: 30+ people building software used in 50+ countries.',
  )

  await page(
    'What we make',
    'products',
    [
      {
        blockType: 'pageIntro',
        eyebrow: 'what we make',
        heading: 'Every tool we make started with a person.',
        body: 'A coach drowning in admin. A store selling everywhere but unsure where the profit is. A teacher with no easy way to sell a course. We heard those stories, then built the fix. Together our tools have helped more than 50,000 people.',
        layout: 'stacked',
        buttons: [
          { label: 'New from Linno', url: '#linno-family', style: 'primary' },
          { label: 'WPFunnels: for creators', url: '#wpfunnels-family', style: 'outline' },
          { label: 'RexTheme: for stores', url: '#rextheme-family', style: 'outline' },
        ],
      },
      { blockType: 'productShowcase', brand: 'linno', label: 'New from Linno', background: 'white' },
      { blockType: 'productShowcase', brand: 'wpfunnels', label: 'The WPFunnels family', background: 'paper' },
      { blockType: 'productShowcase', brand: 'rextheme', label: 'The RexTheme family', background: 'white' },
      {
        blockType: 'helpCTA',
        faces,
        note: 'not sure which one you need?',
        heading: "Tell us what you're trying to do. One of us will point you to the right tool.",
        buttons: [{ label: 'Talk to a human', url: '/contact', style: 'dark' }],
      },
    ],
    'LinCoach, Linview, LinChannel, WPFunnels, Mail Mint, Creator LMS, Product Feed Manager, Cart Lift and WPVR.',
  )

  await page(
    'Work with us',
    'careers',
    [
      {
        blockType: 'heroPhoto',
        image: img.standup,
        eyebrow: 'work with us',
        heading: "Come build things you're proud of.",
        body: 'Freedom to experiment, room to grow, and 30+ teammates who have your back.',
        height: 'medium',
        buttons: [{ label: 'See open roles', url: '#openings', style: 'primary' }],
      },
      {
        blockType: 'reasons',
        heading: 'Why people stay.',
        items: [
          { title: "you'll grow", body: 'Learning, mentorship and paid training, with real chances to take on more.' },
          { title: 'your work matters', body: 'What you build is used by businesses in 50+ countries.' },
          { title: 'we win together', body: 'Teamwork, creativity and success that everyone shares.' },
          { title: 'your voice counts', body: 'Share ideas, shape projects and push for change.' },
        ],
      },
      {
        blockType: 'perksWall',
        heading: 'We look after our people.',
        note: 'the good stuff, in photos',
        photoPerks: [
          { image: img.lunch, caption: 'lunch + unlimited coffee' },
          { image: img.outing, caption: 'a yearly company tour' },
          { image: img.training, caption: 'paid training' },
        ],
        otherPerks: [
          { label: 'Competitive salary' },
          { label: 'Yearly salary review' },
          { label: 'Performance bonus' },
          { label: 'Festival bonuses' },
          { label: 'Marriage bonus and leave' },
          { label: 'Parental bonus and leave' },
        ],
      },
      {
        blockType: 'jobsList',
        heading: 'Open roles.',
        note: 'based in our Dhaka office',
        emptyText: 'No open roles right now, but we still want to hear from you.',
        portfolio: {
          photo: img.lincolnFace,
          note: "don't see your role?",
          text: 'Send your portfolio anyway. Good people always find a place here.',
          label: 'Send your portfolio',
          url: '/contact',
        },
      },
    ],
    'Careers at Linno: lunch, a yearly company tour, paid training and a team that has your back.',
  )

  await page(
    'Journal',
    'journal',
    [
      {
        blockType: 'pageIntro',
        eyebrow: 'the journal',
        heading: 'Notes from Dhaka.',
        body: 'The latest from our world and beyond. Product stories, lessons from building a company, and life at the office.',
        layout: 'split',
      },
      { blockType: 'journalFeed', showFeatured: true, limit: 60 },
      { blockType: 'newsletter', note: 'no spam, promise', heading: 'One email a month, written by a human.' },
    ],
    'Product stories, lessons from building a company, and life at the Linno office.',
  )

  await page(
    'Contact',
    'contact',
    [
      {
        blockType: 'contactSection',
        photo: img.contact,
        photoNote: 'this is where your message lands',
        heading: 'Talk to a human.',
        body: 'No bots, no ticket numbers. One of us will read this and write back.',
        facesNote: "you'll hear from one of us",
        faces,
        topics: [
          { label: 'Just saying hi' },
          { label: 'Help with a product' },
          { label: 'Partnership' },
          { label: 'Press' },
          { label: 'Careers' },
        ],
        successNote: 'got it, thank you!',
        successText: "Your note is with the team. We'll get back to you soon.",
        quickLinks: [
          { title: 'need product help?', body: 'WPFunnels, Mail Mint and Creator LMS support lives at getwpfunnels.com', url: 'https://getwpfunnels.com' },
          { title: 'using a RexTheme tool?', body: 'Product Feed Manager, Cart Lift and WPVR support lives at rextheme.com', url: 'https://rextheme.com' },
          { title: 'want to join us?', body: 'See open roles or send us your portfolio', url: '/careers' },
        ],
      },
    ],
    'Get in touch with the Linno team in Dhaka.',
  )

  /* ---------- Menu & footer ---------- */
  await payload.updateGlobal({
    slug: 'header',
    overrideAccess: true,
      context,
    data: {
      logo: img.logo,
      links: [
        { label: 'Our story', url: '/about' },
        { label: 'What we make', url: '/products' },
        { label: 'Work with us', url: '/careers' },
        { label: 'Journal', url: '/journal' },
      ],
      cta: { label: 'Talk to a human', url: '/contact', showDot: true },
      _status: 'published',
    },
  })
  await payload.updateGlobal({
    slug: 'footer',
    overrideAccess: true,
      context,
    data: {
      logo: img.logoDark,
      note: 'thanks for scrolling all the way down',
      headline: 'Software made by people, for people.',
      address: 'Linno Global Limited, formerly CODEREX\nPanthapath, Dhaka 1205, Bangladesh\nenquiry@linno.io',
      columns: [
        {
          title: 'Linno',
          links: [
            { label: 'Our story', url: '/about' },
            { label: 'Work with us', url: '/careers' },
            { label: 'Journal', url: '/journal' },
            { label: 'Contact', url: '/contact' },
          ],
        },
        {
          title: 'Brands',
          links: [
            { label: 'WPFunnels', url: 'https://getwpfunnels.com' },
            { label: 'RexTheme', url: 'https://rextheme.com' },
            { label: 'All products', url: '/products' },
          ],
        },
        {
          title: 'Say hi on',
          links: [
            { label: 'LinkedIn', url: 'https://www.linkedin.com/company/linnoltd/' },
            { label: 'Facebook', url: 'https://www.facebook.com/linnoltd' },
            { label: 'X', url: 'https://x.com/linnoltd' },
            { label: 'YouTube', url: 'https://www.youtube.com/@linnoltd' },
          ],
        },
      ],
      legal: '© 2026 Linno Global Limited. Innovation. Fueled by People.',
      // The current privacy policy on linno.io, until it is copied into a page here.
      privacyUrl: 'https://linno.io/privacy',
      _status: 'published',
    },
  })

  payload.logger.info('Seed complete.')
  process.exit(0)
}

function makeUploader(payload: Payload) {
  return async (file: string, alt: string) => {
    const filePath = path.isAbsolute(file) ? file : path.join(repoImages, file)
    const doc = await payload.create({ collection: 'media', overrideAccess: true, data: { alt }, filePath })
    return doc.id
  }
}

await run()
