/* =============================================================================
 * FitQuest — data/exercises.js
 * -----------------------------------------------------------------------------
 * Pure DATA, no logic. Everything the quest generator picks from:
 *
 *   FQ.Data.SAFETY_RULES   – general rules shown on first launch and in the footer
 *   FQ.Data.EXERCISES      – the exercise library (with form cues + cautions)
 *   FQ.Data.SCHEMES        – "challenge styles": how sets/reps are phrased
 *   FQ.Data.WORKOUT_TYPES  – which muscle groups a checklist pulls from
 *   FQ.Data.WARMUP / COOLDOWN – fixed bookend checklist items
 *
 * Sources used to shape this content (programming guidance + form cues):
 *   - ACSM resistance-training position stand (2009, updated 2026): 2–3 sets of
 *     8–12 reps at moderate loads, controlled tempo, multi-joint lifts for major
 *     muscle groups, training to failure not required.
 *   - Machine setup/form cues summarised from gym-education articles (Lifetime
 *     "Experience Life", PureGym, Basic-Fit).
 *   - ADHD + exercise guidance (CHADD, ADD.org): novelty and variety, short
 *     "start small" options, immediate rewards.
 *
 * TO ADD AN EXERCISE: copy an entry, give it a unique `id`, and pick a
 * `category` that exists in WORKOUT_TYPES. That's it — the generator finds it.
 *
 * Exercise fields:
 *   id          unique string, never change it once players have save data
 *   name        display name
 *   category    'push' | 'pull' | 'legs' | 'core'  (used by WORKOUT_TYPES)
 *   stat        which stat (from Config.STATS) gains XP
 *   equipment   'machine' | 'cable' | 'dumbbell' | 'barbell' | 'bodyweight'
 *   type        'reps' (counted reps) | 'hold' (timed hold)
 *   difficulty  1 (easiest/most guided) .. 3 (needs more skill)
 *   perSide     true if reps are done one side at a time
 *   cues        short form tips (shown under "Form tips")
 *   caution     the single most important safety warning
 *   image       OPTIONAL picture/GIF shown in "Form tips", e.g.
 *               image: 'assets/images/exercises/leg_press.gif'
 *               (WARMUP and COOLDOWN below accept `image` too)
 *
 * ICONS: every `icon` field in this file and in config.js can be an emoji
 * ('🛡️') OR an image path ('assets/icons/upper.png'). See FQ.Utils.icon.
 * ========================================================================== */
(function (FQ) {
  'use strict';

  FQ.Data = FQ.Data || {};

  /* ---------------------------------------------------------------------- */
  /* General safety rules                                                    */
  /* ---------------------------------------------------------------------- */
  FQ.Data.SAFETY_RULES = [
    'Check with a doctor before starting a new exercise program, especially if you have a heart, joint, or blood-pressure condition.',
    'Always warm up first. Cold muscles and joints get hurt more easily.',
    'Form beats weight. If your form breaks down, the weight is too heavy — lower it.',
    'Stop if you feel sharp pain, dizziness, chest pain, or numbness. Muscle burn is normal; joint pain is not.',
    '"Heavy" in this app always means "heavy with clean form, with 1–2 reps left in the tank." Never lift to the point of failing a rep.',
    'Use a spotter, safety pins, or a machine for anything heavy. Ask gym staff to show you how to set up a machine you have not used.',
    'Breathe: exhale as you push or pull the weight, inhale as you lower it. Do not hold your breath.',
    'Rest 1–3 minutes between sets and drink water.',
  ];

  /* ---------------------------------------------------------------------- */
  /* Exercise library                                                        */
  /* ---------------------------------------------------------------------- */
  FQ.Data.EXERCISES = [
    /* ---------------- PUSH (chest, shoulders, triceps) ---------------- */
    {
      id: 'machine_chest_press', name: 'Machine Chest Press', category: 'push', stat: 'push',
      equipment: 'machine', type: 'reps', difficulty: 1,
      cues: [
        'Set the seat so the handles line up with the middle of your chest.',
        'Keep your back and head against the pad; feet flat on the floor.',
        'Keep elbows slightly tucked (about 45°), not flared straight out.',
      ],
      caution: 'Do not lock your elbows hard at the top; stop just short of lockout.',
    },
    {
      id: 'db_bench_press', name: 'Dumbbell Bench Press', category: 'push', stat: 'push',
      equipment: 'dumbbell', type: 'reps', difficulty: 2,
      cues: [
        'Sit on the bench with dumbbells on your thighs, then lie back and bring them up together.',
        'Lower until the dumbbells are about level with your chest, elbows at about 45°.',
        'Press up and slightly in; keep shoulder blades squeezed back.',
      ],
      caution: 'Lower the weights to your thighs (or the floor, close to you) when done — do not drop them out wide.',
    },
    {
      id: 'incline_db_press', name: 'Incline Dumbbell Press', category: 'push', stat: 'push',
      equipment: 'dumbbell', type: 'reps', difficulty: 2,
      cues: [
        'Set the bench to a low incline (about 30°).',
        'Press up over your upper chest, not over your face.',
        'Control the lowering for about 2 seconds.',
      ],
      caution: 'Use lighter weights than flat bench; the shoulder is in a more vulnerable position.',
    },
    {
      id: 'seated_db_shoulder_press', name: 'Seated Dumbbell Shoulder Press', category: 'push', stat: 'push',
      equipment: 'dumbbell', type: 'reps', difficulty: 2,
      cues: [
        'Use a bench with back support set upright.',
        'Start with dumbbells at shoulder height, palms forward.',
        'Press straight up without arching your lower back off the pad.',
      ],
      caution: 'If you feel a pinch in the shoulder, reduce the weight or turn palms slightly toward each other.',
    },
    {
      id: 'machine_shoulder_press', name: 'Machine Shoulder Press', category: 'push', stat: 'push',
      equipment: 'machine', type: 'reps', difficulty: 1,
      cues: [
        'Set the seat so the handles start at about shoulder height.',
        'Keep your back flat against the pad.',
        'Press up smoothly, lower slowly.',
      ],
      caution: 'Keep your neck relaxed — do not shrug your shoulders up to your ears.',
    },
    {
      id: 'cable_triceps_pushdown', name: 'Cable Triceps Pushdown', category: 'push', stat: 'push',
      equipment: 'cable', type: 'reps', difficulty: 1,
      cues: [
        'Stand tall, elbows pinned to your sides.',
        'Push the bar or rope down until your arms are straight.',
        'Only your forearms move; your upper arms stay still.',
      ],
      caution: 'Do not lean your body weight over the bar to move more weight.',
    },
    {
      id: 'db_lateral_raise', name: 'Dumbbell Lateral Raise', category: 'push', stat: 'push',
      equipment: 'dumbbell', type: 'reps', difficulty: 1,
      cues: [
        'Use light dumbbells — this muscle is small.',
        'Raise your arms out to the sides to shoulder height with a slight bend in the elbow.',
        'Lower slowly; no swinging.',
      ],
      caution: 'Do not raise above shoulder height or swing with your back.',
    },
    {
      id: 'pec_deck', name: 'Pec Deck (Machine Fly)', category: 'push', stat: 'push',
      equipment: 'machine', type: 'reps', difficulty: 1,
      cues: [
        'Set the seat so the handles are at chest height.',
        'Keep a soft bend in the elbows and squeeze the handles together in front of you.',
        'Return slowly until you feel a light stretch in the chest.',
      ],
      caution: 'Do not let the handles pull your arms back past your body; stop at a comfortable stretch.',
    },

    /* ---------------- PULL (back, biceps) ---------------- */
    {
      id: 'lat_pulldown', name: 'Lat Pulldown', category: 'pull', stat: 'pull',
      equipment: 'cable', type: 'reps', difficulty: 1,
      cues: [
        'Tuck your thighs under the pad and grip the bar a bit wider than your shoulders.',
        'Think "hands are hooks": drive your elbows down toward your hips.',
        'Pull the bar to your upper chest, then let it rise slowly.',
      ],
      caution: 'Never pull the bar behind your neck. Do not lean way back to yank the weight.',
    },
    {
      id: 'seated_cable_row', name: 'Seated Cable Row', category: 'pull', stat: 'pull',
      equipment: 'cable', type: 'reps', difficulty: 1,
      cues: [
        'Sit tall with a slight knee bend and a neutral (flat) back.',
        'Pull the handle to your belly button, squeezing shoulder blades together.',
        'Let the weight return slowly — do not let the plates crash.',
      ],
      caution: 'Do not round your lower back or rock back and forth to move the weight.',
    },
    {
      id: 'chest_supported_db_row', name: 'Chest-Supported Dumbbell Row', category: 'pull', stat: 'pull',
      equipment: 'dumbbell', type: 'reps', difficulty: 1,
      cues: [
        'Lie face-down on a bench set to a low incline.',
        'Let the dumbbells hang, then row them toward your hips.',
        'Pause briefly at the top and squeeze your back.',
      ],
      caution: 'Keep your chest on the pad — the support is what protects your lower back.',
    },
    {
      id: 'one_arm_db_row', name: 'One-Arm Dumbbell Row', category: 'pull', stat: 'pull',
      equipment: 'dumbbell', type: 'reps', difficulty: 2, perSide: true,
      cues: [
        'Place one hand and knee on a flat bench; keep your back flat like a table.',
        'Row the dumbbell toward your hip, elbow close to your body.',
        'Lower until your arm is straight.',
      ],
      caution: 'Do not twist your torso to lift heavier; keep hips and shoulders square.',
    },
    {
      id: 'assisted_pullup', name: 'Assisted Pull-Up Machine', category: 'pull', stat: 'pull',
      equipment: 'machine', type: 'reps', difficulty: 2,
      cues: [
        'On this machine MORE weight = MORE help. Start with a lot of assistance.',
        'Kneel or stand on the platform, grip the handles, and pull your chin over the bar.',
        'Lower all the way down under control.',
      ],
      caution: 'Step on and off the platform carefully — it moves. Use the steps provided.',
    },
    {
      id: 'db_biceps_curl', name: 'Dumbbell Biceps Curl', category: 'pull', stat: 'pull',
      equipment: 'dumbbell', type: 'reps', difficulty: 1,
      cues: [
        'Stand tall with elbows by your sides, palms facing forward.',
        'Curl the dumbbells up, then lower for about 2 seconds.',
        'Upper arms stay still — no swinging.',
      ],
      caution: 'If you have to swing your body to lift it, the weight is too heavy.',
    },
    {
      id: 'hammer_curl', name: 'Dumbbell Hammer Curl', category: 'pull', stat: 'pull',
      equipment: 'dumbbell', type: 'reps', difficulty: 1,
      cues: [
        'Hold dumbbells with palms facing each other (like holding a hammer).',
        'Curl up without moving your elbows forward.',
        'Lower slowly.',
      ],
      caution: 'Keep your wrists straight, not bent back.',
    },
    {
      id: 'cable_face_pull', name: 'Cable Face Pull', category: 'pull', stat: 'pull',
      equipment: 'cable', type: 'reps', difficulty: 2,
      cues: [
        'Set a rope attachment at about face height.',
        'Pull the rope toward your forehead, splitting the rope apart.',
        'Finish with elbows high and hands beside your ears.',
      ],
      caution: 'Use light weight; this is a posture and shoulder-health exercise, not a max-strength lift.',
    },

    /* ---------------- LEGS ---------------- */
    {
      id: 'leg_press', name: 'Leg Press', category: 'legs', stat: 'legs',
      equipment: 'machine', type: 'reps', difficulty: 1,
      cues: [
        'Feet flat on the platform about shoulder-width apart.',
        'Lower until knees are near 90° — only as deep as your hips stay on the seat.',
        'Push through your whole foot; knees track in line with your toes.',
      ],
      caution: 'Never lock your knees at the top, and do not let your lower back round off the pad.',
    },
    {
      id: 'goblet_squat', name: 'Dumbbell Goblet Squat', category: 'legs', stat: 'legs',
      equipment: 'dumbbell', type: 'reps', difficulty: 2,
      cues: [
        'Hold one dumbbell vertically against your chest.',
        'Sit down between your heels with your chest up.',
        'Stand up by pushing the floor away; knees follow your toes.',
      ],
      caution: 'Only go as low as you can keep your heels down and your back flat.',
    },
    {
      id: 'leg_extension', name: 'Leg Extension', category: 'legs', stat: 'legs',
      equipment: 'machine', type: 'reps', difficulty: 1,
      cues: [
        'Line up your knee joint with the machine\'s pivot point.',
        'The ankle pad sits just above your feet.',
        'Straighten your legs, pause, lower slowly.',
      ],
      caution: 'Use moderate weight and avoid jerking — this machine puts load on the knee joint.',
    },
    {
      id: 'leg_curl', name: 'Seated Leg Curl', category: 'legs', stat: 'legs',
      equipment: 'machine', type: 'reps', difficulty: 1,
      cues: [
        'Line up your knee with the pivot point and lock the thigh pad down snugly.',
        'Curl your heels down and back under the seat.',
        'Return slowly; do not let the weight snap back.',
      ],
      caution: 'Keep your hips in the seat; lifting them off means the weight is too heavy.',
    },
    {
      id: 'db_romanian_deadlift', name: 'Dumbbell Romanian Deadlift', category: 'legs', stat: 'legs',
      equipment: 'dumbbell', type: 'reps', difficulty: 3,
      cues: [
        'Stand with dumbbells in front of your thighs, knees softly bent.',
        'Push your hips BACK (like closing a car door with your butt) while the weights slide down your legs.',
        'Stop when you feel a hamstring stretch, then squeeze your glutes to stand.',
      ],
      caution: 'Your back must stay flat the whole time. If it rounds, stop higher and use less weight.',
    },
    {
      id: 'db_walking_lunge', name: 'Dumbbell Walking Lunge', category: 'legs', stat: 'legs',
      equipment: 'dumbbell', type: 'reps', difficulty: 2, perSide: true,
      cues: [
        'Hold light dumbbells at your sides.',
        'Step forward and lower until both knees are around 90°.',
        'Front knee stays over the foot, not caving inward.',
      ],
      caution: 'Make sure you have a clear path. Start with bodyweight if balance is an issue.',
    },
    {
      id: 'machine_calf_raise', name: 'Calf Raise (Machine or Leg Press)', category: 'legs', stat: 'legs',
      equipment: 'machine', type: 'reps', difficulty: 1,
      cues: [
        'Balls of your feet on the edge of the platform.',
        'Rise up as high as possible, pause, then lower for a stretch.',
        'Slow and controlled — no bouncing.',
      ],
      caution: 'If using the leg press, keep the safety stops engaged and your knees soft.',
    },
    {
      id: 'hip_thrust_machine', name: 'Hip Thrust / Glute Bridge Machine', category: 'legs', stat: 'legs',
      equipment: 'machine', type: 'reps', difficulty: 2,
      cues: [
        'Upper back on the pad, feet flat, shins vertical at the top.',
        'Drive through your heels and squeeze your glutes to lift your hips.',
        'Keep ribs down — do not over-arch your lower back at the top.',
      ],
      caution: 'Start light and make sure the pad/belt is positioned on your hips, not your stomach.',
    },

    /* ---------------- CORE ---------------- */
    {
      id: 'plank', name: 'Forearm Plank', category: 'core', stat: 'core',
      equipment: 'bodyweight', type: 'hold', difficulty: 1,
      cues: [
        'Elbows under your shoulders, body in a straight line from head to heels.',
        'Squeeze your glutes and brace your stomach like you are about to be poked.',
        'Breathe normally.',
      ],
      caution: 'Stop the set when your hips sag — quality time only counts.',
    },
    {
      id: 'dead_bug', name: 'Dead Bug', category: 'core', stat: 'core',
      equipment: 'bodyweight', type: 'reps', difficulty: 1, perSide: true,
      cues: [
        'Lie on your back, arms up, knees bent at 90° above your hips.',
        'Press your lower back into the floor.',
        'Slowly extend the opposite arm and leg, then switch.',
      ],
      caution: 'If your lower back lifts off the floor, shorten how far you reach.',
    },
    {
      id: 'pallof_press', name: 'Cable Pallof Press', category: 'core', stat: 'core',
      equipment: 'cable', type: 'reps', difficulty: 2, perSide: true,
      cues: [
        'Stand side-on to a cable set at chest height, handle at your chest.',
        'Press the handle straight out and resist the cable pulling you sideways.',
        'Hold for a second, bring it back in.',
      ],
      caution: 'Use a light weight; your hips and shoulders should not rotate at all.',
    },
    {
      id: 'captains_chair_knee_raise', name: 'Captain\'s Chair Knee Raise', category: 'core', stat: 'core',
      equipment: 'machine', type: 'reps', difficulty: 2,
      cues: [
        'Back against the pad, forearms on the arm rests.',
        'Raise your knees toward your chest by curling your pelvis up.',
        'Lower slowly without swinging.',
      ],
      caution: 'Keep your back on the pad; swinging strains the lower back.',
    },
    {
      id: 'side_plank', name: 'Side Plank', category: 'core', stat: 'core',
      equipment: 'bodyweight', type: 'hold', difficulty: 2, perSide: true,
      cues: [
        'Elbow under your shoulder, feet stacked (or knees down for an easier version).',
        'Lift your hips so your body is a straight line.',
        'Do both sides.',
      ],
      caution: 'Stop if you feel it in your shoulder rather than your side.',
    },
  ];

  /* ---------------------------------------------------------------------- */
  /* Challenge schemes                                                       */
  /* ---------------------------------------------------------------------- */
  /*
   * A scheme turns an exercise into a checklist prompt. Rotating schemes is a
   * cheap way to add novelty (important for ADHD) while the exercise library
   * stays small and safe.
   *
   * Template placeholders (filled by questGenerator.fillTemplate):
   *   {exercise}  exercise name
   *   {sets}      number of sets (adjusted for quest size)
   *   {side}      " per side" if the exercise is one-sided, otherwise ""
   *
   * Fields:
   *   appliesTo     'reps' or 'hold' — must match exercise.type
   *   difficulty    schemes above the player's max difficulty are skipped
   *   sets          default number of sets
   *   xpMultiplier  harder schemes give a little more XP
   *   weight        how often this scheme is picked relative to others
   */
  FQ.Data.SCHEMES = [
    {
      id: 'standard', name: 'Classic', appliesTo: 'reps', difficulty: 1, sets: 3, xpMultiplier: 1.0, weight: 4,
      template: 'Do {sets} sets of 10 {exercise}{side}. Pick a weight where the last 2 reps feel tough but your form stays clean.',
    },
    {
      id: 'descending', name: 'Descending Weight', appliesTo: 'reps', difficulty: 1, sets: 3, xpMultiplier: 1.2, weight: 2,
      template: 'Do {sets} sets of {exercise}{side}, 10 reps each, in descending weight: drop the weight about 10–20% each set.',
    },
    {
      id: 'pyramid', name: 'Pyramid Up', appliesTo: 'reps', difficulty: 1, sets: 3, xpMultiplier: 1.2, weight: 2,
      template: 'Pyramid: {sets} sets of {exercise}{side}. Add a little weight each set while reps drop (12 → 10 → 8). Only add weight if form stays solid.',
    },
    {
      id: 'tempo', name: 'Slow-Mo', appliesTo: 'reps', difficulty: 1, sets: 3, xpMultiplier: 1.1, weight: 2,
      template: 'Slow-mo challenge: {sets} sets of 8 {exercise}{side}, taking a full 3 seconds to lower the weight each rep.',
    },
    {
      id: 'heavy_six', name: 'Heavy Six', appliesTo: 'reps', difficulty: 3, sets: 3, xpMultiplier: 1.3, weight: 1,
      template: 'Heavy Six: do {sets} sets of 6 {exercise}{side} at the heaviest weight you can move with perfect form — stop each set with 1–2 reps still in the tank. Use a spotter or machine safeties.',
    },
    {
      id: 'hold_standard', name: 'Steady Hold', appliesTo: 'hold', difficulty: 1, sets: 3, xpMultiplier: 1.0, weight: 3,
      template: 'Hold a {exercise}{side} for 20–30 seconds, {sets} times. Rest 30 seconds between holds.',
    },
    {
      id: 'hold_ladder', name: 'Hold Ladder', appliesTo: 'hold', difficulty: 2, sets: 3, xpMultiplier: 1.2, weight: 2,
      template: 'Ladder: {sets} {exercise} holds{side}, adding 10 seconds each time (20s → 30s → 40s). Stop a hold early if your form slips.',
    },
  ];

  /* ---------------------------------------------------------------------- */
  /* Workout types                                                           */
  /* ---------------------------------------------------------------------- */
  /*
   * `slots` lists categories in the order exercises are picked. Big compound
   * movements are listed first so they are done while the player is fresh.
   * A full quest uses all slots; a quick quest uses the first N (see
   * Config.QUEST_SIZES), so put the most important categories first.
   */
  FQ.Data.WORKOUT_TYPES = [
    { id: 'full_body', name: 'Full Body', icon: '⚔️', slots: ['legs', 'push', 'pull', 'legs', 'core'] },
    { id: 'upper',     name: 'Upper Body', icon: '🛡️', slots: ['push', 'pull', 'push', 'pull', 'core'] },
    { id: 'lower',     name: 'Lower Body + Core', icon: '🦵', slots: ['legs', 'legs', 'core', 'legs', 'core'] },
  ];

  /* ---------------------------------------------------------------------- */
  /* Fixed bookend items                                                     */
  /* ---------------------------------------------------------------------- */
  FQ.Data.WARMUP = {
    name: 'Warm-Up',
    text: 'Warm up: 5–10 minutes of easy cardio (bike, rower, or treadmill walk), then do 1 light practice set before your first exercise.',
    cues: [
      'You should be breathing a bit harder but still able to talk.',
      'Add arm circles, leg swings, and bodyweight squats (10 each) to loosen up.',
    ],
    caution: 'Never skip this — warm muscles are much less likely to get injured.',
  };

  FQ.Data.COOLDOWN = {
    name: 'Cool-Down',
    text: 'Cool down: 5 minutes of easy walking or light stretching, then drink some water. Quest complete!',
    cues: [
      'Stretch the muscles you trained today, holding each stretch for 20–30 seconds.',
      'Stretches should feel like gentle tension, never pain.',
    ],
    caution: 'If you feel dizzy or unwell after training, sit down, rest, and hydrate.',
  };
})(window.FQ = window.FQ || {});
