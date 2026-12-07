// Buying guides: long-form pages that answer what Indian parents search for before they buy,
// and link through to the matching categories. Shown at /guides and /guides/[slug].
//
// Each section: { heading, paras: [string], bullets?: [string], links?: [{ label, href }] }

const cat = (slug) => `/products?category=${slug}`;

export const GUIDES_UPDATED = '2026-11-30';

export const GUIDES = [
  {
    slug: 'newborn-baby-essentials-checklist',
    title: 'Newborn Baby Essentials Checklist for Indian Parents',
    description:
      'A complete newborn shopping checklist for India: clothes, diapers, feeding, bath and skin care, sleep and travel. What you really need for the first 3 months, and what can wait.',
    intro: [
      'Getting ready for a new baby is exciting, but the shopping list can feel endless. This checklist covers what most families in India need for the first three months, grouped by daily routine, so you can buy the essentials first and add the rest as your baby grows.',
      'Babies grow quickly, so buy small quantities in newborn sizes and more in the next size up.',
    ],
    sections: [
      {
        heading: 'Clothing',
        paras: ['Soft cotton is the most comfortable choice for Indian weather. Choose front-opening or envelope-neck designs that are easy to put on a newborn.'],
        bullets: [
          '6 to 8 jablas or onesies (vests)',
          '4 to 6 rompers or sleepsuits',
          '2 to 3 caps, mittens and socks sets',
          '4 to 6 swaddle cloths or wraps',
          '1 to 2 warm sets if you live in a cooler region or have winter birth',
        ],
        links: [{ label: 'Shop baby clothing', href: cat('clothing') }],
      },
      {
        heading: 'Diapers and wipes',
        paras: ['A newborn can need 8 to 12 diaper changes a day. Keep a small pack of newborn-size diapers and a larger pack of the next size, as many babies outgrow newborn size within weeks.'],
        bullets: [
          'Newborn and small size diapers',
          'Gentle, fragrance-free baby wipes',
          'Diaper rash cream',
          'Waterproof changing mat',
        ],
        links: [
          { label: 'Shop diapers', href: cat('diaper') },
          { label: 'Shop baby wipes', href: cat('wipes') },
        ],
      },
      {
        heading: 'Feeding',
        paras: ['Whether you breastfeed, bottle feed or do both, a few basics make feeding easier, especially at night.'],
        bullets: [
          '2 to 4 feeding bottles with newborn (slow-flow) nipples',
          'Bottle brush and a steriliser or a vessel for boiling',
          'Burp cloths and bibs',
          'Breast pump and storage bags, if you plan to express milk',
          'Nursing pillow for comfortable feeds',
        ],
        links: [
          { label: 'Shop feeding essentials', href: cat('baby-feeding') },
          { label: 'Shop breast pumps', href: cat('brest-pumps') },
        ],
      },
      {
        heading: 'Bath and skin care',
        paras: ["A newborn's skin is delicate. Choose mild, baby-specific products and avoid strong fragrances."],
        bullets: [
          'Baby bath tub or bath seat',
          'Mild baby wash and shampoo',
          'Baby lotion or oil for massage',
          '2 to 3 soft hooded towels',
          'Baby nail clipper and a soft hairbrush',
        ],
        links: [
          { label: 'Shop bath tubs', href: cat('bath-tubs') },
          { label: 'Shop baby body care', href: cat('baby-body-care') },
        ],
      },
      {
        heading: 'Sleep',
        paras: ['Newborns sleep 14 to 17 hours a day. A firm, flat sleeping surface with no pillows or soft toys inside is the safest place for your baby to sleep.'],
        bullets: [
          'Cradle, crib or baby bed with a firm mattress',
          'Fitted sheets (2 to 3)',
          'Mosquito net for the cradle or bed',
          'Light blankets or sleeping bags suited to the season',
        ],
        links: [
          { label: 'Shop cradles and cribs', href: cat('cradles-cribs') },
          { label: 'Shop baby beds', href: cat('baby-beds') },
        ],
      },
      {
        heading: 'Going out',
        paras: ["You will need a safe way to carry your baby from the first hospital visit. Strollers and prams with a lie-flat seat suit newborns; carriers keep your hands free."],
        bullets: [
          'Stroller or pram suitable from birth',
          'Baby carrier with head and neck support',
          'Diaper bag with a changing pad',
        ],
        links: [
          { label: 'Shop strollers', href: cat('stroller') },
          { label: 'Shop baby carriers', href: cat('baby-carriers') },
        ],
      },
      {
        heading: 'What can wait',
        paras: ['High chairs, walkers, potty seats, ride-on toys and most toys are not needed in the first months. Buy them when your baby is ready, usually from around 6 months onwards.'],
      },
    ],
    faqs: [
      { q: 'How many diapers does a newborn use per day?', a: 'Most newborns use 8 to 12 diapers a day in the first weeks. The number usually drops to 6 to 8 a day after the first few months.' },
      { q: 'How many clothes does a newborn need?', a: 'About 6 to 8 vests or onesies and 4 to 6 rompers is enough for most families, especially if you wash clothes every day or two. Babies outgrow newborn sizes quickly, so do not overbuy.' },
      { q: 'When should I start buying baby products?', a: 'Many parents start in the third trimester, around 28 to 32 weeks, so everything is ready well before the due date.' },
    ],
  },

  {
    slug: 'how-to-choose-a-baby-stroller',
    title: 'How to Choose a Baby Stroller or Pram in India',
    description:
      'Stroller or pram? Learn what to check before you buy: age and weight limits, recline, safety harness, wheels, brakes, folding and weight, so you pick the right stroller for Indian roads.',
    intro: [
      'A good stroller makes outings with your baby easier for years. With so many models available, it helps to know which features matter most for your baby\'s age, your home and the roads you use every day.',
    ],
    sections: [
      {
        heading: 'Stroller or pram: what is the difference?',
        paras: [
          'A pram usually has a flat, bassinet-style bed for newborns to lie in. A stroller has a seat that reclines, and is mostly used once a baby can hold up their head.',
          'Many modern strollers have a seat that reclines almost flat, so they can be used from birth. If you want one product from newborn to toddler, look for a fully reclining seat or a convertible model.',
        ],
        links: [
          { label: 'Shop prams', href: cat('prams') },
          { label: 'Shop strollers', href: cat('stroller') },
        ],
      },
      {
        heading: 'Check the age and weight limit',
        paras: ['Every stroller states the age and maximum weight it is designed for. Choose one that covers your baby now and for the next two to three years if you want to buy only once.'],
      },
      {
        heading: 'Safety features to look for',
        bullets: [
          'A five-point safety harness that holds the shoulders, waist and between the legs',
          'Brakes that lock firmly with a foot pedal',
          'A sturdy frame with no wobble when pushed',
          'A canopy or sunshade for protection from sun and rain',
          'A bumper bar or front guard for older babies',
        ],
        paras: ['Always use the harness, even on short trips, and never hang heavy bags from the handle as this can tip the stroller over.'],
      },
      {
        heading: 'Wheels and suspension for Indian roads',
        paras: ['Larger wheels and suspension give a smoother ride on uneven pavements and broken roads. Front swivel wheels make turning easy in malls and markets; being able to lock them helps on rough ground.'],
      },
      {
        heading: 'Folding, weight and storage',
        paras: ['If you travel by car or auto, or live in a building without a lift, check how much the stroller weighs and how small it folds. One-hand fold models are handy when you are carrying your baby. A storage basket underneath is useful for diaper bags and shopping.'],
      },
      {
        heading: 'Travel systems and carry cots',
        paras: ['Some families prefer a carry cot or travel system that can move between the stroller and the car. These are convenient for frequent car travel.'],
        links: [{ label: 'Shop carry cots and car seats', href: cat('carry-cot-car') }],
      },
    ],
    faqs: [
      { q: 'From what age can a baby use a stroller?', a: 'A stroller with a seat that reclines flat, or a pram with a bassinet, can be used from birth. Upright stroller seats are for babies who can hold up their head and sit with support, usually from around 6 months.' },
      { q: 'Which type of stroller is best for Indian roads?', a: 'Look for larger wheels, some suspension and a sturdy frame. These handle uneven pavements and rough roads better than very lightweight models with small wheels.' },
      { q: 'Is a lightweight stroller safe?', a: 'Yes, if it has a five-point harness, good brakes and suits your baby\'s age and weight. Lightweight strollers are ideal for travel and small spaces.' },
    ],
  },

  {
    slug: 'baby-diaper-size-guide',
    title: 'Baby Diaper Size Guide: Which Size Does My Baby Need?',
    description:
      'Diaper sizes by baby weight (NB, S, M, L, XL, XXL), signs it is time to size up, and how to choose between pants and tape diapers. A simple guide for parents in India.',
    intro: [
      'Choosing the right diaper size prevents leaks, rashes and red marks. Diaper sizes go by your baby\'s weight, not age, so two babies of the same age can need different sizes.',
      'The ranges below are typical. Weight ranges differ slightly between brands, so always check the chart printed on the pack.',
    ],
    sections: [
      {
        heading: 'Typical diaper sizes by weight',
        bullets: [
          'NB (newborn): up to about 5 kg',
          'S (small): about 3 to 8 kg',
          'M (medium): about 7 to 12 kg',
          'L (large): about 9 to 14 kg',
          'XL (extra large): about 12 to 17 kg',
          'XXL: about 15 kg and above',
        ],
        paras: ['Where two sizes overlap, choose the bigger size if your baby is at the top of the range or growing fast.'],
        links: [{ label: 'Shop diapers by size', href: cat('diaper') }],
      },
      {
        heading: 'Signs it is time for the next size',
        bullets: [
          'Leaks, especially at night',
          'Red marks around the waist or thighs',
          'The tapes only just reach the centre, or the pants feel tight',
          'The diaper does not cover your baby\'s bottom fully',
        ],
      },
      {
        heading: 'Tape diapers or pant diapers?',
        paras: [
          'Tape diapers are easiest for newborns and young babies who change lying down. Pant-style diapers pull up like underwear and suit active babies who roll and crawl, usually from around 6 months.',
          'Many parents use pants in the day and tape diapers or a bigger size at night for extra absorbency.',
        ],
      },
      {
        heading: 'Preventing diaper rash',
        bullets: [
          'Change wet or dirty diapers promptly',
          'Clean gently with water or fragrance-free wipes',
          'Let the skin dry before putting on a fresh diaper',
          'Use a barrier cream if the skin looks red',
        ],
        links: [
          { label: 'Shop baby wipes', href: cat('wipes') },
          { label: 'Shop baby care', href: cat('baby-care') },
        ],
      },
    ],
    faqs: [
      { q: 'How do I know my baby\'s diaper size?', a: 'Go by weight. Check your baby\'s current weight against the size chart on the pack. If your baby is between two sizes, the larger size is usually more comfortable and leaks less.' },
      { q: 'When should I switch from tape to pant diapers?', a: 'Most parents switch once the baby starts rolling over and crawling, often from around 6 months, because pants are quicker to put on a moving baby.' },
      { q: 'How many diapers will I need of each size?', a: 'Babies use the most diapers in the first months, about 8 to 12 a day, and fewer as they grow. Buy small packs of newborn size and larger packs of the sizes your baby will use for longer.' },
    ],
  },

  {
    slug: 'best-toys-by-age',
    title: 'Best Toys for Babies and Kids by Age (0 to 8 Years)',
    description:
      'Which toys suit which age? A simple age-by-age toy guide for babies, toddlers and kids, from rattles and play gyms to ride-ons, cycles and learning toys, with safety tips for Indian parents.',
    intro: [
      'The right toy at the right age helps children learn, move and play safely. This guide groups popular toy types by age and explains what each stage is good for.',
      'Always check the age label on the pack. In India, toys must carry the BIS (ISI) standard mark, which shows they meet national safety standards.',
    ],
    sections: [
      {
        heading: '0 to 6 months: see, hear and grasp',
        paras: ['Young babies explore with their eyes, ears and hands. Toys with bright contrast, gentle sounds and easy-to-grasp shapes work best.'],
        bullets: ['Rattles and soft toys made for babies', 'Play gyms and activity mats', 'Teethers', 'Musical cot mobiles'],
        links: [{ label: 'Shop baby mats', href: cat('baby-mat') }],
      },
      {
        heading: '6 to 12 months: sit, crawl and discover',
        paras: ['Babies learn cause and effect at this age: push a button, something happens.'],
        bullets: ['Stacking cups and rings', 'Push-button and musical toys', 'Soft blocks and balls', 'Bath toys'],
        links: [{ label: 'Shop toys', href: cat('toys') }],
      },
      {
        heading: '1 to 3 years: walk, push and pretend',
        paras: ['Toddlers love to move and copy what adults do.'],
        bullets: ['Push-along and ride-on toys', 'Shape sorters and simple puzzles', 'Pretend-play kitchen, doctor and tool sets', 'Large crayons and drawing boards'],
        links: [{ label: 'Shop ride-on toys', href: cat('ride-on-toys') }],
      },
      {
        heading: '3 to 5 years: build, balance and imagine',
        paras: ['Children build balance and coordination quickly, and enjoy longer, more creative play.'],
        bullets: ['Tricycles and balance bikes', 'Scooters with three wheels', 'Building blocks and construction sets', 'Board games for young children', 'A study table for drawing and early learning'],
        links: [
          { label: 'Shop kids cycles', href: cat('cycles') },
          { label: 'Shop skating and scooters', href: cat('skating-scooter') },
          { label: 'Shop study tables', href: cat('study-table') },
        ],
      },
      {
        heading: '5 to 8 years: ride, create and learn',
        paras: ['Older children are ready for bigger cycles, kids electric cars and bikes, and toys that challenge them.'],
        bullets: ['Bicycles with training wheels', 'Kids electric cars and bikes', 'Science, art and craft kits', 'Strategy and puzzle games'],
        links: [{ label: 'Shop kids electric vehicles', href: cat('electric-vehicles') }],
      },
      {
        heading: 'Toy safety tips',
        bullets: [
          'Keep toys with small parts away from children under 3, as they can be a choking hazard',
          'Check for the BIS (ISI) mark and the age label',
          'Inspect toys regularly for loose parts or sharp edges',
          'Always supervise children on ride-ons, cycles and scooters, and use a helmet',
        ],
      },
    ],
    faqs: [
      { q: 'What toys are best for a 1 year old?', a: 'Push-along toys, stacking toys, soft blocks, simple shape sorters and musical toys suit most 1 year olds, as they are learning to walk and explore cause and effect.' },
      { q: 'At what age can a child ride a tricycle?', a: 'Many children can ride a tricycle from around 2 to 3 years, once they can sit steadily and push pedals. Check the age and weight limit of the tricycle.' },
      { q: 'Are toys sold in India required to be safety certified?', a: 'Yes. Toys sold in India must meet BIS safety standards and carry the ISI mark.' },
    ],
  },

  {
    slug: 'kids-electric-car-buying-guide',
    title: 'Kids Electric Car and Bike Buying Guide',
    description:
      'Buying a kids electric car, jeep or bike in India? Check age and weight limits, battery (6V or 12V), parental remote control, speed, charging and safety before you buy.',
    intro: [
      'Battery-operated ride-ons are a favourite gift for children. Picking the right one comes down to your child\'s age and size, where they will ride and the safety features you want.',
    ],
    sections: [
      {
        heading: 'Choose by age and weight',
        paras: ['Every ride-on lists a recommended age and a maximum weight. Smaller ride-ons suit toddlers; larger two-seater cars and jeeps suit older children. Choose one your child fits comfortably today, with a little room to grow.'],
        links: [{ label: 'Shop kids electric vehicles', href: cat('electric-vehicles') }],
      },
      {
        heading: 'Battery: 6V or 12V?',
        paras: [
          'Most kids ride-ons run on a 6V or 12V rechargeable battery. 6V models are slower and suit younger children on smooth, flat floors. 12V models have more power for grass, slopes and older children.',
          'Check the charging time and how long a full charge lasts, so play time matches your routine.',
        ],
      },
      {
        heading: 'Parental remote control',
        paras: ['Many electric cars come with a remote control so a parent can steer and stop the car. This is very useful for younger children who are still learning to steer.'],
      },
      {
        heading: 'Safety features',
        bullets: [
          'Seat belt',
          'Low, adjustable speed settings',
          'Soft start, so the car does not jerk forward',
          'Sturdy wheels suited to where your child will ride',
        ],
        paras: ['Always supervise children while they ride, keep them away from roads, slopes and water, and use a helmet on bikes.'],
      },
      {
        heading: 'Pedal and push ride-ons',
        paras: ['For younger toddlers, a push ride-on or a tricycle is often a better first vehicle. They build balance and leg strength without a battery.'],
        links: [
          { label: 'Shop ride-on toys', href: cat('ride-on-toys') },
          { label: 'Shop kids cycles', href: cat('cycles') },
        ],
      },
    ],
    faqs: [
      { q: 'What age is a kids electric car suitable for?', a: 'Small battery ride-ons often suit children from around 2 to 3 years, especially with a parental remote. Larger 12V cars and jeeps are usually for children from about 3 to 8 years. Always follow the age and weight limit given for the model.' },
      { q: 'Is 6V or 12V better for kids?', a: '6V ride-ons are gentler and suit younger children indoors or on smooth ground. 12V ride-ons have more power for older children, grass and small slopes.' },
      { q: 'How long does a kids electric car battery last?', a: 'It depends on the model, battery size, the child\'s weight and the surface. Check the run time and charging time listed for the specific product.' },
    ],
  },
];

export function getGuide(slug) {
  return GUIDES.find((g) => g.slug === slug) || null;
}
