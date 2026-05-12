import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRightIcon, CalendarIcon, MapPinIcon, UsersIcon, WalletIcon, XIcon } from 'lucide-react';

const EVENTS = [
  {
    id: 'wedding-aurora',
    title: 'Aurora Wedding',
    type: 'Wedding',
    date: 'May 18, 2025',
    location: 'Lakeview Estate',
    guests: 150,
    budget: '$20,000',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80',
    overview: 'A sunset wedding with a lakeside ceremony and candlelit reception. Focused on warm lighting, refined florals, and efficient vendor coordination.',
    timeline: [
      'Discovery and theme selection (6 months before)',
      'Venue and catering lock-in (5 months before)',
      'Design mockups and vendor finalization (3 months before)',
      'Guest experience planning and RSVP follow-ups (6 weeks before)',
      'On-site setup and ceremony rehearsal (day before)',
      'Event execution and teardown (event day)'
    ],
    results: 'Delivered on budget with 98% RSVP attendance, seamless transitions between ceremony and reception, and strong vendor satisfaction scores.'
  },
  {
    id: 'birthday-sienna',
    title: 'Sienna Birthday',
    type: 'Birthday',
    date: 'Feb 02, 2025',
    location: 'Skyline Loft',
    guests: 40,
    budget: '$2,500',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1200&q=80',
    overview: 'A modern loft celebration with curated music, ambient lighting, and a refined dessert station.',
    timeline: [
      'Concept and guest list (4 weeks before)',
      'Vendor sourcing and menu design (3 weeks before)',
      'Decor buildout and playlist finalization (1 week before)',
      'Event setup and hosting (event day)'
    ],
    results: 'Clean setup within budget, high guest engagement, and strong feedback on lighting and music.'
  },
  {
    id: 'conference-summit',
    title: 'Summit Conference',
    type: 'Conference',
    date: 'Nov 12, 2024',
    location: 'Harbor Convention Center',
    guests: 80,
    budget: '$8,000',
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&q=80',
    overview: 'A two-track professional summit with a compact stage design, clear signage, and well-paced session blocks.',
    timeline: [
      'Agenda and speaker alignment (8 weeks before)',
      'Venue layout and AV planning (6 weeks before)',
      'Sponsor placement and signage (3 weeks before)',
      'Run-of-show rehearsal (1 week before)',
      'Event execution and feedback review (event day)'
    ],
    results: 'Sessions ran on time with 92% attendee satisfaction and positive sponsor feedback.'
  },
  {
    id: 'garden-party',
    title: 'Garden Party',
    type: 'Garden Party',
    date: 'Jun 07, 2025',
    location: 'Rosewood Gardens',
    guests: 60,
    budget: '$3,000',
    image: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=1200&q=80',
    overview: 'A daytime garden gathering with soft floral styling, lounge seating, and acoustic background music.',
    timeline: [
      'Moodboard and palette selection (5 weeks before)',
      'Florals and rentals booked (4 weeks before)',
      'Menu planning and logistics (2 weeks before)',
      'Setup and host coordination (event day)'
    ],
    results: 'Effortless flow across zones, no weather disruptions, and highly rated catering.'
  },
  {
    id: 'gala-dinner',
    title: 'Gala Dinner',
    type: 'Gala Dinner',
    date: 'Oct 21, 2024',
    location: 'Grand Hall',
    guests: 200,
    budget: '$30,000',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=80',
    overview: 'Black-tie fundraiser with formal dining, live quartet, and structured guest check-in.',
    timeline: [
      'Sponsor and program planning (10 weeks before)',
      'Menu finalization and seating plan (6 weeks before)',
      'Decor and lighting production (3 weeks before)',
      'Gala execution with stage management (event day)'
    ],
    results: 'Exceeded fundraising goal, smooth arrivals, and excellent stage visibility.'
  },
  {
    id: 'rooftop-evening',
    title: 'Rooftop Evening',
    type: 'Rooftop',
    date: 'Aug 15, 2025',
    location: 'Orchid Rooftop',
    guests: 150,
    budget: '$12,000',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=80',
    overview: 'City skyline celebration with minimalistic decor, signature cocktails, and a live DJ set.',
    timeline: [
      'Venue booking and permits (6 weeks before)',
      'Lighting and sound checks (2 weeks before)',
      'Bar menu and staff scheduling (1 week before)',
      'Event production and teardown (event day)'
    ],
    results: 'Strong turnout with steady bar service and high guest satisfaction on music and ambiance.'
  }
];

export const GalleryPage: React.FC = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeEvent = useMemo(() => EVENTS.find(e => e.id === activeId) || null, [activeId]);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-serif text-4xl md:text-5xl text-graphite mb-3">Event Gallery</h1>
          <p className="text-neutral text-lg max-w-2xl mx-auto">
            Full event stories from planning to execution, with a complete view of results and outcomes.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {EVENTS.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="relative text-left overflow-hidden rounded-3xl border border-gold/25 bg-gold/5 hover:border-gold/40 hover:shadow-gold/20 transition-all cursor-pointer"
              onClick={() => setActiveId(event.id)}
            >
              <div className="relative h-64">
                <img src={event.image} alt={event.title} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-graphite/80 via-graphite/20 to-transparent" />
                <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs border"
                  style={{ borderColor: 'rgba(201,162,74,0.5)', color: '#C9A24A', background: 'rgba(201,162,74,0.18)' }}>
                  {event.type}
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white font-serif text-2xl mb-2">{event.title}</h3>
                  <div className="flex flex-wrap gap-3 text-xs text-white/70">
                    <span className="flex items-center gap-1.5"><CalendarIcon size={12} />{event.date}</span>
                    <span className="flex items-center gap-1.5"><MapPinIcon size={12} />{event.location}</span>
                  </div>
                </div>
              </div>
              <div className="p-5 flex items-center justify-between">
                <div className="text-left">
                  <p className="text-sm text-neutral">{event.guests} guests</p>
                  <p className="font-serif text-lg text-graphite">{event.budget}</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setActiveId(event.id); }}
                  className="w-10 h-10 rounded-full border border-gold/40 text-gold flex items-center justify-center hover:bg-gold/10 transition-colors"
                >
                  <ArrowRightIcon size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeEvent && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setActiveId(null)} />
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="relative w-full max-w-4xl bg-white rounded-3xl overflow-hidden border border-gold/20 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="relative h-64 flex-shrink-0">
                <img src={activeEvent.image} alt={activeEvent.title} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-graphite/85 via-graphite/10 to-transparent" />
                <button
                  onClick={() => setActiveId(null)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 text-graphite flex items-center justify-center hover:bg-white transition-colors"
                  aria-label="Close"
                >
                  <XIcon size={16} />
                </button>
                <div className="absolute bottom-4 left-6 right-6">
                  <p className="text-gold text-xs tracking-widest uppercase mb-2">Full Event Story</p>
                  <h2 className="text-white font-serif text-3xl">{activeEvent.title}</h2>
                  <div className="flex flex-wrap gap-4 mt-3 text-xs text-white/70">
                    <span className="flex items-center gap-1.5"><CalendarIcon size={12} />{activeEvent.date}</span>
                    <span className="flex items-center gap-1.5"><MapPinIcon size={12} />{activeEvent.location}</span>
                    <span className="flex items-center gap-1.5"><UsersIcon size={12} />{activeEvent.guests} guests</span>
                    <span className="flex items-center gap-1.5"><WalletIcon size={12} />{activeEvent.budget}</span>
                  </div>
                </div>
              </div>

              <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <h3 className="font-serif text-xl text-graphite mb-3">Overview</h3>
                  <p className="text-sm text-neutral leading-relaxed mb-6">{activeEvent.overview}</p>

                  <h3 className="font-serif text-xl text-graphite mb-3">Timeline</h3>
                  <div className="space-y-3">
                    {activeEvent.timeline.map((step) => (
                      <div key={step} className="flex items-start gap-3 text-sm text-graphite">
                        <div className="mt-1 w-2.5 h-2.5 rounded-full bg-gold flex-shrink-0" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-neutral-lightest rounded-2xl border border-neutral-100 p-6 h-fit">
                  <h3 className="font-serif text-lg text-graphite mb-3">Results</h3>
                  <p className="text-sm text-neutral leading-relaxed">{activeEvent.results}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
