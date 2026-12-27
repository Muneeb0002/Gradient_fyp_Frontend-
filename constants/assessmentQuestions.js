export const ASSESSMENT_MARKS_PRESETS = [3, 4, 5, 7, 10, 14];

/**
 * Return allowed writing duration (in minutes) based on question marks:
 * - 10 / 14 marks -> 12 min
 * - 7 marks (6-9) -> 9 min
 * - 3 / 4 / 5 marks (<6) -> 4 min
 */
export function getWritingMinutesForMarks(marks) {
  const num = Number(marks) || 4;
  if (num >= 10) return 12;
  if (num >= 6) return 9;
  return 4;
}

export const UPLOAD_GRACE_SECONDS = 30;

export const ASSESSMENT_QUESTION_BANK = {
  history: {
    short: [
      {
        topic: "Two-Nation Theory",
        question: "Explain why the Two-Nation Theory became the basis for the demand of Pakistan.",
      },
      {
        topic: "Khilafat Movement",
        question: "Describe two main reasons why the Khilafat Movement failed by 1924.",
      },
      {
        topic: "Simla Deputation",
        question: "What was the significance of the Simla Deputation of 1906 for Indian Muslims?",
      },
    ],
    medium: [
      {
        topic: "Lahore Resolution 1940",
        question: "Why was the Lahore Resolution of 1940 a turning point in the Pakistan Movement?",
      },
      {
        topic: "Nehru Report 1928",
        question: "Why did the Muslim League reject the Nehru Report of 1928? Explain your answer.",
      },
    ],
    long: [
      {
        topic: "Creation of Pakistan",
        question: "How important were Jinnah's Fourteen Points compared to the Government of India Act 1935 in shaping Muslim political demands up to 1940? Explain your answer.",
      },
      {
        topic: "War of Independence 1857",
        question: "Was the introduction of the Enfield rifle the most important reason for the outbreak of the War of Independence in 1857? Explain your answer.",
      },
    ],
  },
  geography: {
    short: [
      {
        topic: "Indus River System",
        question: "Describe two ways the Indus River system supports agriculture in Pakistan.",
      },
      {
        topic: "Monsoon Rainfall",
        question: "Explain how summer monsoon winds bring rainfall to northern Pakistan.",
      },
      {
        topic: "Karez Irrigation",
        question: "Explain why the Karez irrigation system is suited to Balochistan.",
      },
    ],
    medium: [
      {
        topic: "Waterlogging & Salinity",
        question: "Explain the causes of waterlogging and salinity in the Indus Plain and one method used to control them.",
      },
      {
        topic: "Cotton Cultivation",
        question: "Explain the physical and human factors required for cotton cultivation in Pakistan.",
      },
    ],
    long: [
      {
        topic: "Sustainable Water Management",
        question: "Evaluate the advantages and challenges of building large dams versus small-scale irrigation schemes to solve Pakistan's water shortage.",
      },
      {
        topic: "Industrial Development",
        question: "Assess the factors that limit the growth of manufacturing industries in Pakistan and suggest realistic solutions.",
      },
    ],
  },
  economics: {
    short: [
      {
        topic: "Price Elasticity of Demand",
        question: "Define price elasticity of demand and explain one factor that makes demand price inelastic.",
      },
      {
        topic: "Opportunity Cost",
        question: "Using an example, explain the concept of opportunity cost for a government.",
      },
      {
        topic: "Inflation",
        question: "Explain two causes of demand-pull inflation in an economy.",
      },
    ],
    medium: [
      {
        topic: "Market Failure",
        question: "Explain why negative externalities such as air pollution lead to market failure, and describe one government policy to reduce them.",
      },
      {
        topic: "Monetary Policy",
        question: "Analyze how an increase in interest rates affects consumer spending and inflation.",
      },
    ],
    long: [
      {
        topic: "Fiscal vs Monetary Policy",
        question: "Discuss whether fiscal policy is more effective than monetary policy in reducing unemployment during a recession.",
      },
      {
        topic: "International Trade",
        question: "Evaluate the benefits and drawbacks for a developing country of removing tariffs and adopting free trade.",
      },
    ],
  },
  math: {
    short: [
      {
        topic: "Quadratic Equations",
        question: "Solve the quadratic equation 2x² - 7x + 3 = 0 showing all algebraic steps.",
      },
      {
        topic: "Simultaneous Equations",
        question: "Solve the simultaneous equations 3x + 2y = 12 and 5x - 2y = 4, showing full working.",
      },
      {
        topic: "Trigonometry",
        question: "In a right-angled triangle, the hypotenuse is 13 cm and one leg is 5 cm. Find the other leg and sin θ for the angle opposite the 5 cm side.",
      },
    ],
    medium: [
      {
        topic: "Coordinate Geometry",
        question: "Line L passes through A(2, 3) and B(6, 11). Find the gradient of L, its equation, and the equation of the perpendicular bisector of AB.",
      },
      {
        topic: "Differentiation",
        question: "Given y = x³ - 6x² + 9x + 2, find dy/dx and determine the coordinates of the stationary points.",
      },
    ],
    long: [
      {
        topic: "Calculus & Optimization",
        question: "A rectangular box with an open top has a square base of side x cm and volume 500 cm³. Express the total surface area A in terms of x, find the value of x that minimizes A, and prove it is a minimum.",
      },
      {
        topic: "Vectors & Geometry",
        question: "In triangle OAB, OA = a and OB = b. Point M is the midpoint of AB and N lies on OB such that ON:NB = 2:1. Express OM and AN in terms of a and b, and find the ratio in which AN divides OM.",
      },
    ],
  },
};

export function pickAssessmentQuestion(subject, marks, excludeQuestion = "") {
  const key = String(subject || "history").toLowerCase();
  const bank = ASSESSMENT_QUESTION_BANK[key] || ASSESSMENT_QUESTION_BANK.history;
  const num = Number(marks) || 4;
  const tier = num >= 10 ? "long" : num >= 6 ? "medium" : "short";
  const pool = bank[tier] || bank.short;
  const filtered = pool.filter((item) => item.question !== excludeQuestion);
  const candidates = filtered.length > 0 ? filtered : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
