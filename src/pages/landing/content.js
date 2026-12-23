// The words on the landing page live here, away from the layout code.
// "topics" are matched against each mentor's expertise in the database.

export const SEMESTERS = [
  {
    coming: "Your first CIAs, and working out how MUJ marks",
    asked: "How much do CIAs count? Do I need the reference books?",
    topics: ["Academics", "Sports"],
  },
  {
    coming: "Picking a club and surviving maths",
    asked: "Which clubs give you real work? Is it too early for a hackathon?",
    topics: ["Sports", "Hackathons"],
  },
  {
    coming: "DSA starts here, whether you’re ready or not",
    asked: "C++ or Java? How many problems a week? Why doesn’t my recursion stop?",
    topics: ["DSA", "Web Dev"],
  },
  {
    coming: "Choosing your line: job, degree or startup",
    asked: "Can I do two of these? What if I pick wrong?",
    topics: ["Placements", "Higher Studies", "Startups"],
  },
  {
    coming: "Internship applications open, papers begin",
    asked: "Is my resume ready? How do I email a professor?",
    topics: ["Web Dev", "Placements", "Research"],
  },
  {
    coming: "Interviews, GATE prep, first real deadlines",
    asked: "How long does GATE take? What do I do when I’m stuck in an interview?",
    topics: ["Placements", "GATE"],
  },
  {
    coming: "Placement season and final applications",
    asked: "Which offers do I turn down? Who reads my SOP?",
    topics: ["Placements", "Higher Studies"],
  },
  {
    coming: "The last stretch, and what comes after",
    asked: "How do I use the last six months?",
    topics: ["GATE", "Higher Studies"],
  },
];

export const ROADS = [
  {
    id: "placements",
    title: "Placements",
    text: "DSA, projects, a resume that survives, interviews.",
    topics: ["Placements", "Web Dev"],
    stops: ["Internship hunt", "Summer intern", "Placement season", "Offer letter"],
  },
  {
    id: "studies",
    title: "Higher studies",
    text: "GATE, research, SOPs and getting recommendations.",
    topics: ["GATE", "Higher Studies"],
    stops: ["First paper", "GATE and GRE", "SOPs and recs", "Admit"],
  },
  {
    id: "build",
    title: "Build your own",
    text: "Hackathons, E-Cell, first users and first failures.",
    topics: ["Hackathons", "Startups"],
    stops: ["Find a team", "E-Cell", "First users", "Launch"],
  },
];

export const STEPS = [
  {
    title: "Ask it plainly",
    text: "Write what you’re stuck on. “I don’t get DP” is a fine start.",
  },
  {
    title: "Talk it through",
    text: "Meet by video. Share your screen, your code or your resume.",
  },
  {
    title: "Keep the notes",
    text: "Your senior writes down what to do next, so tomorrow isn’t a guess.",
  },
];

export const EXAMPLE_NOTES = [
  "Your recursion is right. The table is indexed one row short, which is why small arrays pass.",
  "Redo coin change and subset sum before you touch knapsack again.",
  "Next stop: LIS. Book me again if the transition still feels like magic.",
];
