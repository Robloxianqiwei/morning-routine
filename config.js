/* =====================================================================
   MORNING ROUTINE — ALL ROUTINE DATA LIVES HERE
   ---------------------------------------------------------------------
   Edit this file to change steps, times, breakfasts, audio, lists.
   You never need to touch app.js.

   Quick guide
   - Times are "H:MM" (24h is fine too). Morning times need no AM/PM.
   - A step looks like:
       { time: "5:00-5:15", name: "Wake up", details: "...",
         checklists: ["warmup"], listen: "quiet" }
     · checklists: names from CHECKLISTS below, or an inline group:
         { title: "Before you leave", items: ["Grab bag", "Leave"] }
     · listen: a key from LISTEN below (or leave it out for no line).
     · type: "breakfast" | "work" | "progress" adds that special block.
     · weekend: { ...fields } replaces those fields on non-weekdays.
   - In names/details, {workout} and {workoutNote} are filled in from
     that day's settings in DAYS.
   - A checklist item can be a plain string, or
       { text: "...", shaveOnly: true }  → only shown on shave days.
   ===================================================================== */

window.ROUTINE = {
  wakeTime: "5:00",
  leaveTime: "8:30",                          // weekday countdown target
  weekdays: ["mon", "tue", "wed", "thu", "fri"], // countdown + morning brief
  weightUnit: "lb",

  // Shown at the top of every work block.
  workBlockIntro: "Write your top 1–3 tasks, start the first. No email.",

  /* ---------- WHICH ROUTINE EACH DAY GETS ---------- */
  days: {
    mon: { label: "60-min day",  routine: "sixty",  workout: "Chest + Core",            breakfast: "scramble" },
    tue: { label: "Run day",     routine: "run",    workout: "Back",                    breakfast: "yogurt" },
    wed: { label: "90-min day",  routine: "ninety", workout: "Shoulders + Arms + Core", workoutNote: "Ultimate workouts", breakfast: "burrito" },
    thu: { label: "Rest day",    routine: "rest",                                       breakfast: "cottage" },
    fri: { label: "60-min day",  routine: "sixty",  workout: "Chest + Back",            workoutNote: "60 min total: pick shorter workouts or fewer sets of each", breakfast: "scramble" },
    sat: { label: "90-min day",  routine: "ninety", workout: "Shoulders + Arms + Core", workoutNote: "Ultimate workouts", breakfast: "burrito" },
    sun: { label: "Run day",     routine: "run",    workout: "Back",                    breakfast: "pancakes",
           extras: ["sundayGrooming", "progressCheck", "mealPrep"] },  // added after the main routine
  },

  /* ---------- ROUTINES (step lists) ---------- */
  routines: {
    ninety: [
      { time: "5:00-5:15", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
      { time: "5:15-6:45", name: "Tonal: {workout}", details: "{workoutNote}", listen: "training" },
      { time: "6:45-7:00", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
      { time: "7:00-7:30", name: "Shower + grooming", checklists: ["grooming"], listen: "gettingReady" },
      { time: "7:30-7:45", name: "Dress, hair, cologne", checklists: ["dress"], listen: "gettingReady" },
      { time: "7:45-8:00", name: "Seeq shake + breakfast + morning brief", type: "breakfast", listen: "brief",
        weekend: { name: "Seeq shake + breakfast", listen: "weekendBreakfast" } },
      { time: "8:00-8:30", name: "Work block, then leave", type: "work", listen: "drive",
        checklists: [{ title: "Then", items: ["Refill water bottle", "Grab bag", "Leave"] }],
        weekend: { name: "Work block", checklists: [], listen: null } },
    ],

    sixty: [
      { time: "5:00-5:15", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
      { time: "5:15-6:15", name: "Tonal: {workout}", details: "{workoutNote}", listen: "training" },
      { time: "6:15-6:30", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
      { time: "6:30-7:00", name: "Shower + grooming", checklists: ["grooming"], listen: "gettingReady" },
      { time: "7:00-7:15", name: "Dress, hair, cologne", checklists: ["dress"], listen: "gettingReady" },
      { time: "7:15-7:30", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief",
        weekend: { name: "Shake + breakfast", listen: "weekendBreakfast" } },
      { time: "7:30-8:30", name: "Work block, then leave", type: "work", listen: "drive",
        weekend: { name: "Work block", listen: null } },
    ],

    run: [
      { time: "5:00-5:15", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
      { time: "5:15-5:45", name: "2-mile run", listen: "training" },
      { time: "5:45-6:15", name: "Tonal: {workout} (~30 min)", details: "{workoutNote}", listen: "training" },
      { time: "6:15-6:30", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
      { time: "6:30-7:15", name: "Shower, grooming, dress", checklists: ["grooming", "dress"], listen: "gettingReady" },
      { time: "7:15-7:30", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief",
        weekend: { name: "Shake + breakfast", listen: "weekendBreakfast" } },
      { time: "7:30-8:30", name: "Work block, then leave", type: "work", listen: "drive",
        weekend: { name: "Work block", listen: null } },
    ],

    rest: [
      { time: "5:00-5:15", name: "Wake up", checklists: [{ title: "Wake up", items: ["Water", "Daylight", "No phone"] }], listen: "quiet" },
      { time: "5:15-5:30", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
      { time: "5:30-6:00", name: "Run outside", listen: "training" },
      { time: "6:00-6:30", name: "Shower, grooming, dress", checklists: ["grooming", "dress"], listen: "gettingReady" },
      { time: "6:30-6:45", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief",
        weekend: { name: "Shake + breakfast", listen: "weekendBreakfast" } },
      { time: "6:45-8:30", name: "Work block, then leave", type: "work", listen: "drive",
        details: "5-min break around 7:45.",
        weekend: { name: "Work block", listen: null } },
    ],
  },

  /* ---------- SUNDAY EXTRAS (steps with no time window) ---------- */
  extras: {
    sundayGrooming: {
      name: "Sunday grooming",
      checklists: [{ items: [
        "Eyebrows: pluck between, trim long strays, don't reshape",
        "Nose/ear hair",
        "Neckline/sideburns",
        "Nails",
        "Beard lines",
        "Fresh pillowcase",
        "Check razor blade (change every 5–7 shaves)",
      ] }],
    },
    progressCheck: {
      name: "Progress check",
      type: "progress",   // shows the weight / Strength Score / sleep form; saves to the Progress tab
      details: "Bodyweight after the bathroom, before food or water.",
      checklists: [{ items: ["Front + side photo (same light, same spot)"] }],
    },
    mealPrep: {
      name: "Meal prep",
      checklists: [{ items: [
        "8–10 breakfast burritos (freeze) OR a tray of egg muffins",
        "Wash/portion berries",
      ] }],
    },
  },

  /* ---------- CHECKLISTS ---------- */
  checklists: {
    wake: { title: "Wake up", items: [
      "16–20 oz water",
      "2–3 min daylight",
      "Workout clothes",
      "No phone",
    ] },
    warmup: { title: "Warm-up", items: [
      "Arm circles ×20",
      "Band/broomstick pass-throughs ×10",
      "Cat-cow ×8",
      "Open books ×6/side",
      "Scap push-ups ×10",
      "First Tonal set light",
    ] },
    mobility: { title: "Mobility / posture", items: [
      "Chin tucks 10 × 5s hold",
      "Wall slides 2×10",
      "Face pulls or band pull-aparts 2×15",
      "Doorway pec stretch 2×30s/side",
      "Foam roller upper back 60s",
      "Dead hang 2×20–30s",
      "Half-kneeling hip flexor 30–45s/side",
      "Child's pose 30s",
    ] },
    grooming: { title: "Shower + grooming", items: [
      "Face cleanser in warm water",
      "30–60s cold finish",
      { text: "Shave: gel, with the grain, cold rinse, alcohol-free balm", shaveOnly: true },
      "Vitamin C (optional)",
      "Moisturizer with SPF 30+",
      "Brush 2 min + floss + tongue scraper",
      "Deodorant",
    ] },
    dress: { title: "Dress, hair, cologne", items: [
      "Dress",
      "Hair",
      "Cologne: 2–3 sprays neck/chest/wrists before the shirt, don't rub",
    ] },
  },

  /* ---------- "LISTEN TO" LINES ---------- */
  listen: {
    quiet: "Nothing. No phone.",
    training: "Hype playlist or Tonal coach audio",
    mobility: "Calm music or silence",
    gettingReady: "Podcast or audiobook (game dev, business)",
    brief: "Morning brief",
    weekendBreakfast: "A podcast or music",
    drive: "Second podcast or team call on the drive",
  },

  /* ---------- BREAKFAST (shown inside the breakfast step) ---------- */
  breakfast: {
    rule: "Protein + carb + fruit/veg, ~40g protein total.",
    always: [
      "1 scoop Seeq (milk instead of water = +8g protein)",
      "3–5g creatine",
      "A fruit",
    ],
    meals: {
      scramble: { name: "Scramble",                            detail: "3 eggs, spinach, peppers, cheese, toast, fruit" },
      yogurt:   { name: "Greek yogurt bowl",                   detail: "1 cup yogurt, granola, berries, honey" },
      burrito:  { name: "Breakfast burrito or 4 egg muffins",  detail: "From Sunday prep, plus fruit" },
      cottage:  { name: "Cottage cheese + fruit",              detail: "Toast with peanut butter" },
      pancakes: { name: "Protein pancakes",                    detail: "Kodiak mix, eggs, berries" },
    },
    swaps: [
      "Turkey ham melt: 3 turkey, 3 ham, 2 cheese, whole-grain bread, tomato",
      "Bagel egg sandwich",
    ],
    note: "Sausage/deli meat a few times a week, not daily.",
  },

  /* ---------- SHAVING (Settings toggle) ---------- */
  shaving: {
    default: "daily",
    modes: {
      daily: { label: "Daily",       days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] },
      mts:   { label: "Mon/Thu/Sat", days: ["mon", "thu", "sat"] },
    },
  },

  /* ---------- EASY WEEK ---------- */
  easyWeek: {
    everyNthWeek: 7,
    banner: "Easy week: half the sets or ~30% less weight, easy-pace runs, full mobility.",
  },

  /* ---------- TONIGHT TAB ---------- */
  tonight: {
    start: "8:30 PM",
    bed: "9:00 PM",
    items: [
      "Pick tomorrow's outfit",
      "Fill water bottle + set out shaker, Seeq, creatine",
      { text: "Queue tomorrow's Tonal workout", type: "tonal" },       // shows tomorrow's workout
      "Night skincare: cleanser, moisturizer",
      { text: "BHA exfoliant", type: "bha", note: "1–2 nights/week, only before a non-shave day" },
      "Brush + floss",
      "Phone charging outside bedroom, alarm set",
    ],
    // Extra items on specific nights (key = tonight's day).
    byNight: {
      tue: ["Lay out everything, tomorrow is a 90-min day."],
      fri: ["Lay out everything, tomorrow is a 90-min day."],
    },
  },

  /* ---------- GROCERIES TAB ---------- */
  groceries: [
    "Seeq", "Creatine", "Eggs (2–3 dozen)", "Greek yogurt", "Cottage cheese", "Milk",
    "Shredded + sliced cheese", "Deli turkey + ham", "Sausage or chicken sausage",
    "Tortillas", "Whole-grain bread", "Bagels", "Frozen hash browns", "Granola", "Honey",
    "Peanut butter", "Kodiak mix", "Bananas", "Berries", "Oranges", "Spinach",
    "Bell peppers", "Tomatoes", "Salsa",
  ],
};
