/* =====================================================================
   MORNING ROUTINE — ALL ROUTINE DATA LIVES HERE
   ---------------------------------------------------------------------
   Edit this file to change steps, times, breakfasts, audio, lists.
   You never need to touch app.js.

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
     · type: "breakfast" | "work" | "progress" adds that special block.
     · brief: true adds the "Brief didn't show up?" tip.
     · skipOn: ["sat"] hides the step on those days.
   - In names/details, {tonal} and {tonalNote} come from that day.
   - A checklist item can be a plain string, or
       { text: "...", shaveOnly: true }  → only on shave days
       { text: "...", tonalOnly: true }  → only on days with Tonal
   ===================================================================== */

window.ROUTINE = {
  weightUnit: "lb",

  // Shown at the top of every work block.
  workBlockIntro: "Write your top 1–3 tasks, start the first. No email.",

  // Shown when you tap "Brief didn't show up?" (morning or nightly brief).
  briefHelp: "Check your computer is on, awake, and the Claude desktop app is open.",

  /* ---------- TODAY: EACH DAY'S MORNING ----------
     label     = subtitle under the day name
     tonal     = that day's Tonal workout (also used by Tonight's
                 "Queue tomorrow's Tonal workout"); leave out = no Tonal
     leave     = countdown target on the Today tab (leave out = none)
     sameAs    = reuse another day's steps                              */
  days: {
    mon: {
      label: "Run + Chest + Core", tonal: "Chest + Core", breakfast: "scramble", leave: "8:30",
      steps: [
        { time: "5:00-5:15", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "5:15-6:15", name: "Tonal: {tonal}", details: "{tonalNote}", listen: "training" },
        { time: "6:15-6:45", name: "2-mile run", listen: "training" },   // runs always come after Tonal
        { time: "6:45-7:00", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "7:00-7:30", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "7:30-7:45", name: "Dress, hair, cologne", checklists: ["dress"], listen: "gettingReady" },
        { time: "7:45-8:00", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "8:00-8:30", name: "Work block, then leave", type: "work", listen: "drive" },
      ],
    },

    tue: {
      label: "Back", tonal: "Back", breakfast: "yogurt", leave: "8:30",
      steps: [
        { time: "5:00-5:15", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "5:15-6:15", name: "Tonal: {tonal}", details: "{tonalNote}", listen: "training" },
        { time: "6:15-6:30", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "6:30-7:00", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "7:00-7:15", name: "Dress, hair, cologne", checklists: ["dress"], listen: "gettingReady" },
        { time: "7:15-7:30", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "7:30-8:30", name: "Work block, then leave", type: "work", listen: "drive" },
      ],
    },

    wed: {
      label: "Shoulders + Arms · late start", tonal: "Shoulders + Arms", breakfast: "burrito", leave: "8:30",
      steps: [
        { time: "5:45-6:00", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "6:00-7:00", name: "Tonal: {tonal}", details: "{tonalNote}", listen: "training" },
        { time: "7:00-7:15", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "7:15-7:45", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "7:45-8:00", name: "Dress, hair, cologne", checklists: ["dress"], listen: "gettingReady" },
        { time: "8:00-8:15", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "8:15-8:30", name: "Work block, then leave", type: "work", listen: "drive" },
      ],
    },

    thu: {
      label: "Rest day · Easy run", breakfast: "cottage", leave: "8:30",
      steps: [
        { time: "5:45-6:00", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "6:00-6:30", name: "Easy 2-mile run", listen: "training" },
        { time: "6:30-6:45", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "6:45-7:15", name: "Shower, grooming, dress", shower: true, checklists: ["grooming", "dress"], listen: "gettingReady" },
        { time: "7:15-7:30", name: "Shake + breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "7:30-8:30", name: "Work block, then leave", type: "work", listen: "drive" },
      ],
    },

    fri: {
      label: "Chest + Back (60 min total)", tonal: "Chest + Back",
      tonalNote: "60 min total: pick shorter workouts or fewer sets of each",
      breakfast: "scramble", leave: "8:30",
      sameAs: "tue",   // same times as Tuesday
    },

    sat: {
      label: "Practice morning · no Tonal", breakfast: "burrito",
      steps: [
        { time: "5:30-5:45", name: "Wake up, water", checklists: ["wake"], listen: "quiet" },
        { time: "5:45-6:05", name: "Shake + light breakfast + morning brief", type: "breakfast", listen: "brief", brief: true },
        { time: "6:05-6:10", name: "Grab practice bag + water, leave", listen: "drive" },
        { time: "6:30-9:45", name: "Practice" },
        { time: "10:05-10:35", name: "Home: shower, wash face, skincare", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "Afternoon", name: "Long work block (~3 hr) + free time", type: "work" },
      ],
    },

    sun: {
      label: "Shoulders + Arms + Core (90)", tonal: "Shoulders + Arms + Core", tonalNote: "Ultimate workouts",
      breakfast: "pancakes",
      steps: [
        { time: "6:00-6:15", name: "Wake up + warm-up", checklists: ["wake", "warmup"], listen: "quiet" },
        { time: "6:15-7:45", name: "Tonal: {tonal}", details: "{tonalNote}", listen: "training" },
        { time: "7:45-8:00", name: "Mobility / posture", checklists: ["mobility"], listen: "mobility" },
        { time: "8:00-8:30", name: "Shower + grooming", shower: true, checklists: ["grooming"], listen: "gettingReady" },
        { time: "8:30-9:00", name: "Protein pancakes + morning brief", type: "breakfast", listen: "brief", brief: true },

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
        { time: "Sunday extra", name: "Progress check", type: "progress",   // weight / Strength Score / sleep form → Progress tab
          details: "Bodyweight after the bathroom, before food or water.",
          checklists: [{ items: ["Front + side photo (same light, same spot)"] }] },
        { time: "Sunday extra", name: "Meal prep", checklists: [{ items: [
          "8–10 breakfast burritos (freeze) OR a tray of egg muffins",
          "Wash/portion berries",
        ] }] },

        { time: "13:00-16:00", name: "Work block", type: "work" },
        { time: "16:10", name: "Leave for practice", listen: "drive" },
        { time: "16:30-19:15", name: "Practice" },
      ],
    },
  },

  /* ---------- TONIGHT: EACH NIGHT TYPE ---------- */
  tonight: {
    // All-day reminders shown at the top of Tonight.
    reminders: ["Last caffeine by 2 PM", "Taper water after 7:30 PM", "Room cool and dark (65–68°F)"],

    // Which night plan each day gets.
    byDay: { mon: "regular", tue: "practice", wed: "practice", thu: "regular", fri: "regular", sat: "regular", sun: "sunday" },

    // Added to the top of the night-before checklist on these nights.
    extrasByNight: {
      tue: ["Alarm 5:45"],
      wed: ["Alarm 5:45"],
      fri: ["Pack practice bag", "Alarm 5:30 (Sat practice 6:30 AM, leave 6:10)"],
      sat: ["Lay out everything, tomorrow is the 90-min day", "Alarm 6:00"],
      sun: ["Alarm 5:00"],
    },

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
        label: "Sunday night", lightsOut: "21:15",
        steps: [
          { time: "19:35", name: "Home from practice" },
          { time: "19:35-20:05", name: "Dinner" },
          { time: "20:05-20:35", name: "Shower, skincare, teeth", shower: true,
            checklists: [{ items: ["Shower (wash face)"] }, "skincare"] },
          { time: "20:35-20:50", name: "Shut-down + night-before checklist",
            checklists: ["shutdown", "nightBefore"], listen: "nightly", brief: true },
          { time: "20:50-21:15", name: "Read", details: "Phone away", listen: "phoneAway" },
          { time: "21:15", name: "Lights out", listen: "phoneAway" },
        ],
      },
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
      "Alarm set",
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
     session; the other shower that day is conditioner only. */
  hair: {
    labels: { both: "Shampoo + conditioner", shampoo: "Shampoo only", conditioner: "Conditioner only" },
    morning: { mon: "both",        tue: "conditioner", wed: "conditioner", thu: "both",        fri: "both",        sat: "both",        sun: "conditioner" },
    night:   { mon: "conditioner", tue: "both",        wed: "both",        thu: "conditioner", fri: "conditioner", sat: "conditioner", sun: "both" },
  },

  /* ---------- EASY WEEK ---------- */
  easyWeek: {
    everyNthWeek: 7,
    banner: "Easy week: half the sets or ~30% less weight, easy-pace runs, full mobility.",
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
