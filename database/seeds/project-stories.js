// The build descriptions are specific to these projects. Bellavista is documented as a design brief.
export const stories = [
  {
    slug: 'uzengu-english-learning',
    starterSummary: 'English learning platform for Uzbek students.',
    summary: 'An English-learning platform where Uzbek students study daily lessons and teachers manage access and review progress.',
    tags: ['JavaScript', 'Node.js', 'Express', 'Prisma', 'MariaDB', 'Hostinger'],
    sections: [
      [
        'Who it serves',
        'UzEngu brings General English and IELTS study into one place for Uzbek learners. A student can return to the course map, open an available lesson and see which activities are still ahead. Uzbek, English and Russian interface options support learners at different stages.',
      ],
      [
        'How it was built',
        'The student, teacher and administrator areas share a Node.js application. Express handles requests and Prisma connects the application to MariaDB for accounts, course access and progress. Email verification precedes access to the student panel. Lesson media is stored on the Hostinger filesystem.',
      ],
      [
        'A typical learning session',
        'A student signs in, opens an assigned course and practices with vocabulary, lesson audio and exercises. Teachers can be assigned to students, while administrators manage courses and the duration of each learner’s access.',
      ],
    ],
  },
  {
    slug: 'lernede',
    starterSummary: 'German language learning platform concept.',
    summary: 'A bilingual German course that guides English- and Urdu-speaking learners through a 90-day A1–B1 programme.',
    tags: ['TypeScript', 'JavaScript', 'React', 'Vite', 'Node.js', 'Express', 'MySQL'],
    sections: [
      [
        'Who it serves',
        'Lernede gives English- and Urdu-speaking learners a daily route through German vocabulary, sentence practice and revision. Weekly exam practice helps learners revisit what they have studied.',
      ],
      [
        'How it was built',
        'React and TypeScript power the learning interface, bundled with Vite. An Express backend reads lesson material from course files and stores accounts, enrolment, review state and progress in MySQL. This lets the course content evolve independently of student records.',
      ],
      [
        'Inside the learning hub',
        'Students can reopen lessons and continue from saved progress. Teachers have supporting material, and administrators manage access and preview lessons separately from student enrolments.',
      ],
    ],
  },
  {
    slug: 'vekzors',
    starterSummary: 'Custom sportswear and apparel manufacturing website.',
    summary: 'A wholesale sportswear catalogue that helps international buyers compare garments and request a production quote from a Sialkot manufacturer.',
    tags: ['JavaScript', 'React', 'React Router', 'Vite', 'Tailwind CSS', 'JSON-LD'],
    sections: [
      [
        'The buying decision',
        'A buyer needs to know whether a garment fits their design, budget and order size before contacting the factory. VEKZORS groups garments by category and presents fabric specifications, minimum quantities, starting prices and wholesale tiers on product pages.',
      ],
      [
        'How it was built',
        'React powers the catalogue interface, React Router connects category and product pages, and Vite builds the frontend. Tailwind CSS provides responsive layouts. JSON-LD describes catalogue and FAQ content for search engines.',
      ],
      [
        'From comparison to enquiry',
        'A buyer can shortlist a style, check its quantity requirements, then share artwork and order details through a quote form or WhatsApp. Manufacturing guides explain fabric, fit and sampling so buyers can prepare a more precise enquiry.',
      ],
    ],
  },
  {
    slug: 'iqra-signature-salon',
    summary: 'A salon website that connects service discovery and appointment requests with a staff workspace for bookings and content.',
    tags: ['TypeScript', 'JavaScript', 'React', 'Three.js', 'Node.js', 'Express', 'MongoDB', 'Mongoose'],
    sections: [
      [
        'Who it serves',
        'Clients can browse services, prices and galleries before requesting an appointment. Salon staff can review the request by reference number and update its status as they confirm availability.',
      ],
      [
        'How it was built',
        'The React frontend connects to a Node.js and Express API. MongoDB stores bookings and site content through Mongoose. Three.js powers optional 360-degree tours so the salon can add a view of its interior.',
      ],
      [
        'What staff can manage',
        'The admin area lets staff revise service prices, publish offers, curate galleries and review appointment requests. Gallery consent checks give editors control over which client images appear publicly.',
      ],
    ],
  },
  {
    slug: 'bellavista-restaurant',
    summary: 'A restaurant website brief for Bellavista in Islamabad, designed around three visitor questions: what is on the menu, what does it cost and how do I get there?',
    tags: [],
    sections: [
      [
        'The restaurant brief',
        'Bellavista wanted to showcase its food and encourage visits. The brief brings the priced menu, food photography and location information together for guests deciding where to eat.',
      ],
      [
        'Planned guest experience',
        'The proposed mobile layout opens with the restaurant and its food. Guests can move from the menu to a dish detail, explore the gallery, then open directions or contact the restaurant.',
      ],
      [
        'Languages and tools in the brief',
        'The specified implementation uses JavaScript, React, Vite and Tailwind CSS for the visitor interface. The brief pairs a Node.js and Express API with MongoDB and Mongoose so the restaurant can maintain its own menu.',
      ],
    ],
  },
];
