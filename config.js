/* =====================================================================
   MORNING ROUTINE — ALL ROUTINE DATA LIVES HERE
   ---------------------------------------------------------------------
   Edit this file to change steps, times, breakfasts, audio, lists,
   workouts. You never need to touch app.js.

   Quick guide
   - Times are "H:MM". Use 24h for afternoon/evening ("16:10", "21:00");
     the app shows them as 4:10, 9:00. A range is "5:00-5:15", a single
     moment is "16:10". Any other text ("Afternoon") is shown as a label.
   - A step looks like:
       { time: "5:00-5:15", name: "Wake up", details: "...",
         checklists: ["warmup"], listen: "quiet" }
     · checklists: names from CHECKLISTS below, or an inline group:
         { title: "Practice", items: ["Pack practice bag"] }
     · listen: a key from LISTEN below (leave it out for no line).
     · type: "breakfast" | "work" | "progress" | "tonal" | "run"
       adds that special block. "tonal" shows the day's workout from
       TRAINING below; "run" needs run: "steady" or "tempo" and shows
       the run log.
     · brief: true adds the "Brief didn't show up?" tip.
     · skipOn: ["sat"] hides the step on those days.
   - In names/details, {tonal} and {tonalNote} come from that day.
   - A checklist item can be a plain string, or
       { text: "...", shaveOnly: true }  → only on shave days
       { text: "...", tonalOnly: true }  → only on days with Tonal

   Practice is off (Stephen, 2026-12-19) until he says so. The old
   practice-season days and nights are in git history at commit b725d3c;
   the "practice" night plan below is kept, unused, for when it's back.
   ===================================================================== */

window.ROUTINE = {
  weightUnit: "lb",

  // Shown at the top of every work block.
  workBlockIntro: "Write your top 1–3 tasks, start the first. No email.",

  // Shown when you tap "Brief didn't show up?" (morning or nightly brief).
  briefHelp: "Check your computer is on, awake, and the Claude desktop app is open.",

  /* ---------- TODAY: EACH DAY'S MORNING ----------
     Wake 5:30 Monday–Saturday, 7:00 Sunday. Leave 8:30 on school days.
     label     = subtitle under the day name
     tonal     = that day's Tonal workout name (also used by Tonight's
                 "Queue tomorrow's Tonal workout"); leave out = no Tonal.
                 The blocks themselves are in TRAINING → workouts.
     leave     = countdown target on the Today tab (leave out = none)
     sameAs    = reuse another day's steps                              */
  days: {
    mon: {
      label: "Day 1 · Push + Abs A", tonal: "Push + Abs A", breakfast: "scramble", leave: "8:30",
      steps: [
        { time: "5:30-5:45", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "5:45-6:45", name: "Tonal: {tonal}", type: "tonal", listen: "training" },
        { time: "6:45-7:00", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "7:00-7:30", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "7:30-7:45", name: "Dress, hair, cologne", checklists: ["dress"], listen: "gettingReady" },
        { time: "7:45-8:00", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "8:00-8:30", name: "Work block, then leave", type: "work", listen: "drive" },
      ],
    },

    tue: {
      label: "Day 2 · Pull", tonal: "Pull", breakfast: "yogurt", leave: "8:30",
      sameAs: "mon",   // same times as Monday
    },

    wed: {
      label: "Day 3 · Legs · late start", tonal: "Legs", breakfast: "burrito", leave: "8:30",
      sameAs: "mon",
    },

    thu: {
      label: "Day 4 · Abs B + Steady run", tonal: "Abs B", breakfast: "cottage", leave: "8:30",
      steps: [
        { time: "5:30-5:45", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "5:45-6:05", name: "Tonal: {tonal}", type: "tonal", listen: "training" },
        { time: "6:05-6:35", name: "2-mile run #1: steady", type: "run", run: "steady", listen: "training" },   // runs always come after Tonal
        { time: "6:35-6:50", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "6:50-7:20", name: "Shower, grooming, dress", shower: true, checklists: ["grooming", "dress"], listen: "gettingReady" },
        { time: "7:20-7:35", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "7:35-8:30", name: "Work block, then leave", type: "work", listen: "drive" },
      ],
    },

    fri: {
      label: "Day 5 · Upper", tonal: "Upper", breakfast: "scramble", leave: "8:30",
      steps: [
        { time: "5:30-5:45", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "5:45-6:55", name: "Tonal: {tonal}", type: "tonal", listen: "training" },
        { time: "6:55-7:10", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "7:10-7:40", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "7:40-7:55", name: "Dress, hair, cologne", checklists: ["dress"], listen: "gettingReady" },
        { time: "7:55-8:10", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "8:10-8:30", name: "Work block, then leave", type: "work", listen: "drive" },
      ],
    },

    sat: {
      label: "Day 6 · Lower + Abs C + Tempo run", tonal: "Lower + Abs C", breakfast: "burrito",
      steps: [
        { time: "5:30-5:45", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "5:45-6:35", name: "Tonal: {tonal}", type: "tonal", listen: "training" },
        { time: "6:35-7:05", name: "2-mile run #2: tempo", type: "run", run: "tempo", listen: "training" },   // runs always come after Tonal
        { time: "7:05-7:20", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "7:20-7:50", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "7:50-8:05", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "8:05-11:05", name: "Long work block (~3 hr), then free time", type: "work" },
      ],
    },

    sun: {
      label: "Day 7 · Full rest + check-in", breakfast: "pancakes",
      steps: [
        { time: "7:00-7:15", name: "Wake up, water", checklists: ["wake"], listen: "quiet" },
        { time: "7:15-7:30", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "7:30-8:00", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "8:00-8:30", name: "Protein pancakes + morning brief", type: "breakfast", listen: "brief", brief: true },

        // Sunday extras
        { time: "Sunday extra", name: "Sunday grooming", checklists: [{ items: [
          "Eyebrows: pluck between, trim long strays, don't reshape",
          "Nose/ear hair",
          "Neckline/sideburns",
          "Nails",
          "Beard lines",
          "Fresh pillowcase",
          "Check razor blade (change every 5–7 shaves)",
        ] }] },
        { time: "Sunday extra", name: "Sunday check-in", type: "progress",   // weight / Strength Score / deload counter → Progress tab
          details: "Log body weight and Tonal Strength Score. Bodyweight after the bathroom, before food or water.",
          checklists: [{ items: ["Front + side photo (same light, same spot)"] }] },
        { time: "Sunday extra", name: "Meal prep", checklists: [{ items: [
          "8–10 breakfast burritos (freeze) OR a tray of egg muffins",
          "Wash/portion berries",
        ] }] },

        { time: "13:00-16:00", name: "Work block", type: "work" },
      ],
    },
  },

  /* ---------- TRAINING: TONAL + RUNS ----------
     Each Tonal step (type: "tonal") shows that day's workout below.
     Block: sets, move, gear, reps, mode, assist; compound: true gets the
     2-minute rest. A circuit has rounds and moves.
     The deload counter runs Week 1 → 2 → 3 → 4 (deload) → 1, moving on
     each Monday from cycleStart. Settings can correct the week.       */
  training: {
    cycleStart: "2026-12-21",   // the Monday Week 1 starts
    cycleWeeks: 4,              // the last week of each cycle is the deload
    deloadOff: ["Chains", "Eccentric", "Burnout"],
    deloadBanner: "Deload week: drop 1 set per exercise. Chains, Eccentric and Burnout off.",
    rest: { compound: "Rest 2 min", other: "Rest 60–90 s" },
    equipment: "Smart Handles, Smart Bar, Rope, Flat Bench",
    progression: [
      "Start at the bottom of each rep range (8, 10 or 12).",
      "When every set is clean at that count, add 1–2 reps the next week.",
      "At the top of the range (10, 12 or 15), drop back to the bottom and add weight.",
      "Rest 2 min on compound lifts, 60–90 s on isolation and ab sets.",
      "Weeks 1–3 build. Week 4 is the deload: 1 set less per exercise, Chains, Eccentric and Burnout off.",
    ],

    workouts: {
      mon: { title: "Push + Abs A", focus: "Chest, side delts & core", blocks: [
        { sets: 4, move: "Standing Chest Press", gear: "Handles", reps: "8–10", mode: "Chains", assist: "Spotter", compound: true },
        { sets: 4, move: "Standing Lateral Raise", gear: "Handles", reps: "12–15", mode: "Smart Flex", assist: "Burnout" },
        { sets: 3, move: "Low-to-High Chest Fly", gear: "Handles", reps: "12–15", mode: "Smart Flex", assist: "Burnout" },
        { sets: 3, move: "Overhead Triceps Extension", gear: "Rope", reps: "10–12", mode: "Eccentric", assist: "Spotter" },
        { sets: 3, move: "Triceps Pushdown", gear: "Rope", reps: "12–15", mode: "Smart Flex", assist: "Burnout" },
        { rounds: 3, circuit: "Ab circuit", moves: [
          { move: "Kneeling Cable Crunch", gear: "Rope", reps: "12–15", mode: "Smart Flex" },
          { move: "Pullover Crunch", gear: "Handles", reps: "10–12", mode: "Standard" },
          { move: "Plank with Reach", gear: "Bodyweight", reps: "30 sec" },
        ] },
      ] },

      tue: { title: "Pull", focus: "Lat width & rear delts", blocks: [
        { sets: 4, move: "Seated Lat Pulldown", gear: "Bar", reps: "8–10", mode: "Eccentric", assist: "Spotter", compound: true },
        { sets: 4, move: "Straight-Arm Pulldown", gear: "Bar", reps: "12–15", mode: "Smart Flex", assist: "Burnout" },
        { sets: 3, move: "High Face Pull", gear: "Rope", reps: "15", mode: "Smart Flex", assist: "Burnout" },
        { sets: 3, move: "Single-Arm Bent-Over Row", gear: "Handles", reps: "10/side", mode: "Smart Flex", assist: "Spotter", compound: true },
        { sets: 3, move: "Rope Hammer Curl", gear: "Rope", reps: "10–12", mode: "Eccentric", assist: "Burnout" },
      ] },

      wed: { title: "Legs", focus: "Quads, hamstrings & glutes", blocks: [
        { sets: 4, move: "Front Squat", gear: "Bar", reps: "8–10", mode: "Chains", assist: "Spotter", compound: true },
        { sets: 4, move: "RDL", gear: "Bar", reps: "8–10", mode: "Eccentric", assist: "Spotter", compound: true },
        { sets: 3, move: "Bulgarian Split Squat", gear: "Handles", reps: "10/side", mode: "Smart Flex", assist: "Spotter", compound: true },
        { sets: 3, move: "Standing Calf Raise", gear: "Bar or Handles", reps: "15–20", mode: "Smart Flex", assist: "Burnout" },
      ] },

      thu: { title: "Abs B", focus: "Obliques & core", blocks: [
        { rounds: 3, circuit: "Oblique & core circuit", moves: [
          { move: "Half-Kneeling Chop", gear: "Rope", reps: "10–12/side", mode: "Smart Flex" },
          { move: "Standing Pallof Press", gear: "Handles", reps: "12/side", mode: "Smart Flex" },
          { move: "Lateral Bridge", gear: "Bodyweight", reps: "30 sec/side" },
        ] },
      ] },

      fri: { title: "Upper", focus: "V-taper width, thickness & chest balance", blocks: [
        { sets: 4, move: "Seated Overhead Press", gear: "Bar", reps: "8–10", mode: "Chains", assist: "Spotter", compound: true },
        { sets: 4, move: "Bench Press", gear: "Bar or Handles", reps: "8–10", mode: "Chains", assist: "Spotter", compound: true },
        { sets: 4, move: "Bent-Over Barbell Row", gear: "Bar", reps: "8–10", mode: "Smart Flex", assist: "Spotter", compound: true },
        { sets: 4, move: "Leaning Single-Arm Lateral Raise", gear: "Handles · custom move", reps: "12–15/side", mode: "Smart Flex", assist: "Burnout" },
        { sets: 3, move: "Neutral-Grip Lat Pulldown", gear: "Handles", reps: "10–12", mode: "Eccentric", assist: "Spotter", compound: true },
        { sets: 3, move: "Bicep Curl", gear: "Handles", reps: "10–12", mode: "Smart Flex", assist: "Burnout" },
      ] },

      sat: { title: "Lower + Abs C", focus: "Then the tempo run", blocks: [
        { sets: 3, move: "Sumo Deadlift", gear: "Bar", reps: "8–10", mode: "Chains", assist: "Spotter", compound: true },
        { sets: 3, move: "Resisted Step Up or Split Squat", gear: "Handles", reps: "10/side", mode: "Smart Flex", assist: "Spotter", compound: true },
        { sets: 3, move: "Pull-Through", gear: "Rope", reps: "12–15", mode: "Smart Flex", assist: "Burnout" },
        { rounds: 3, circuit: "Ab circuit", moves: [
          { move: "Kneeling Cable Crunch", gear: "Rope", reps: "12–15", mode: "Smart Flex" },
          { move: "Bench Reverse Crunch", gear: "Bodyweight", reps: "30–40 sec" },
          { move: "Supine Arms C-Curve", gear: "Bodyweight", reps: "30 sec" },
        ] },
      ] },
    },

    // The two weekly 2-mile runs. Each run step logs finish time, pace per mile and RPE.
    runs: {
      steady: { label: "Steady", title: "Run #1 · steady", how: "Steady, conversational Zone 2 pace.", miles: 2 },
      tempo:  { label: "Tempo",  title: "Run #2 · tempo",  how: "Tempo: a faster pace you can hold for 2 miles.", miles: 2 },
    },
  },

  /* ---------- TONIGHT: EACH NIGHT TYPE ----------
     Lights out 9:00 every night.                                          */
  tonight: {
    // All-day reminders shown at the top of Tonight.
    reminders: ["Last caffeine by 2 PM", "Taper water after 7:30 PM", "Room cool and dark (65–68°F)"],

    // Which night plan each day gets. Practice is off: when it's back,
    // set practice nights to "practice" again.
    byDay: { mon: "regular", tue: "regular", wed: "regular", thu: "regular", fri: "regular", sat: "regular", sun: "sunday" },

    // Added to the top of the night-before checklist on these nights.
    // ("Alarm set" already shows tomorrow's wake-up time.)
    extrasByNight: {},

    nights: {
      regular: {
        label: "Regular night", lightsOut: "21:00",
        steps: [
          { time: "17:00-17:15", name: "Home, change, water, snack", skipOn: ["sat"] },
          { time: "17:15-18:00", name: "Work block 1", type: "work", listen: "focus" },
          { time: "18:00-18:30", name: "Dinner" },
          { time: "18:30-19:45", name: "Work block 2", type: "work", listen: "focus" },
          { time: "19:45-20:05", name: "Free time", details: "Gaming, videos", listen: "free" },
          { time: "20:05-20:15", name: "Shut-down", checklists: ["shutdown"], listen: "nightly", brief: true },
          { time: "20:15-20:25", name: "Night-before checklist + house reset",
            checklists: ["nightBefore", { title: "House", items: ["House reset"] }] },
          { time: "20:25-20:45", name: "Shower, skincare, teeth", shower: true,
            checklists: [{ items: ["Shower (wash face)"] }, "skincare"] },
          { time: "20:45-21:00", name: "Read", details: "Book, phone away", listen: "phoneAway" },
          { time: "21:00", name: "Lights out", listen: "phoneAway" },
        ],
      },

      // Not used while practices are off.
      practice: {
        label: "Practice night", lightsOut: "22:15",
        steps: [
          { time: "17:00-17:30", name: "Dinner right away" },
          { time: "17:30-18:15", name: "Work block", type: "work", listen: "focus" },
          { time: "18:15-18:25", name: "Night-before checklist NOW + pack practice bag",
            checklists: ["nightBefore", { title: "Practice", items: ["Pack practice bag"] }] },
          { time: "18:25", name: "Leave for practice", listen: "drive" },
          { time: "18:45-21:15", name: "Practice" },
          { time: "21:35-22:05", name: "Home: shake, shower, skincare, teeth", shower: true,
            checklists: [{ title: "Home", items: ["Seeq shake or protein snack", "Shower (always wash face)"] }, "skincare"] },
          { time: "22:05-22:15", name: "2-min journal + tomorrow's top 3",
            details: "Nightly Brief is waiting if you want it, but lights out comes first.", brief: true,
            checklists: [{ items: ["2-min journal: what went well, what to fix tomorrow", "Tomorrow's top 3"] }] },
          { time: "22:15", name: "Lights out", listen: "phoneAway" },
        ],
      },

      sunday: {
        label: "Sunday night", lightsOut: "21:00",
        steps: [
          { time: "18:00-18:30", name: "Dinner" },
          { time: "20:05-20:20", name: "Shut-down + night-before checklist",
            checklists: ["shutdown", "nightBefore"], listen: "nightly", brief: true },
          { time: "20:20-20:45", name: "Shower, skincare, teeth", shower: true,
            checklists: [{ items: ["Shower (wash face)"] }, "skincare"] },
          { time: "20:45-21:00", name: "Read", details: "Phone away", listen: "phoneAway" },
          { time: "21:00", name: "Lights out", listen: "phoneAway" },
        ],
      },
    },
  },

  /* ---------- CHECKLISTS ---------- */
  checklists: {
    wake: { title: "Wake up", items: [
      "16–20 oz water",
      "2–3 min daylight",
      { text: "Workout clothes", tonalOnly: true },
      "No phone",
    ] },
    warmup: { title: "Warm-up", items: [
      "Arm circles ×20",
      "Band/broomstick pass-throughs ×10",
      "Cat-cow ×8",
      "Open books ×6/side",
      "Scap push-ups ×10",
      { text: "First Tonal set light", tonalOnly: true },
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

    // Tonight
    shutdown: { title: "Shut-down", items: [
      "Nightly Brief",
      "Write tomorrow's top 3",
      "2-min journal: what went well, what to fix tomorrow",
    ] },
    nightBefore: { title: "Night-before checklist", nightExtras: true, items: [
      "Outfit",
      "Fill water bottle",
      "Set out shaker + Seeq + creatine",
      { text: "Queue tomorrow's Tonal workout", type: "tonal" },  // shows tomorrow's workout
      "Phone charging outside bedroom",
      { text: "Alarm set", type: "alarm" },                        // shows tomorrow's wake-up time
    ] },
    skincare: { title: "Skincare + teeth", items: [
      "Cleanser",
      "Moisturizer",
      { text: "BHA exfoliant", type: "bha", note: "1–2 nights/week, only before a non-shave day" },
      "Lip balm (optional)",
      "Brush 2 min",
      "Floss",
    ] },
  },

  /* ---------- "LISTEN TO" LINES ---------- */
  listen: {
    quiet: "Nothing. No phone.",
    training: "Hype playlist or Tonal coach audio",
    mobility: "Calm music or silence",
    gettingReady: "Podcast or audiobook (game dev, business)",
    brief: "Morning brief",
    drive: "Second podcast or team call on the drive",
    focus: "Focus music or nothing",
    free: "Whatever you want",
    nightly: "Nightly Brief",
    phoneAway: "Nothing, phone away",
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

  /* ---------- HAIR (every shower step marked shower: true) ----------
     Each shower shows "Hair: ..." in its checklist. Set any day to
     "both", "shampoo" or "conditioner".
     Rule used: shampoo once a day, in the shower after the sweatiest
     session; the other shower that day is conditioner only. With no
     practices, that's the morning shower after Tonal every day. */
  hair: {
    labels: { both: "Shampoo + conditioner", shampoo: "Shampoo only", conditioner: "Conditioner only" },
    morning: { mon: "both",        tue: "both",        wed: "both",        thu: "both",        fri: "both",        sat: "both",        sun: "both" },
    night:   { mon: "conditioner", tue: "conditioner", wed: "conditioner", thu: "conditioner", fri: "conditioner", sat: "conditioner", sun: "conditioner" },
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
