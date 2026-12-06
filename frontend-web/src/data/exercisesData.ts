// src/data/exercisesData.ts

export type MuscleGroup =
  | "Chest"
  | "Back"
  | "Shoulders"
  | "Biceps"
  | "Triceps"
  | "Legs"
  | "Mix";

export type AnimationType = "squat" | "press" | "row" | "curl" | "extension" | "plank";

export type PoseKey =
  | "bench_press"
  | "incline_press"
  | "chest_fly"
  | "pushup"
  | "squat"
  | "leg_press"
  | "leg_extension"
  | "lunge"
  | "shoulder_press"
  | "lateral_raise"
  | "lat_pulldown"
  | "cable_row"
  | "barbell_row"
  | "bicep_curl"
  | "hammer_curl"
  | "preacher_curl"
  | "tricep_pushdown"
  | "tricep_dip"
  | "skullcrusher"
  | "plank";

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  recommendedSets: string;
  idealAngle: string;
  jointTriplet: [number, number, number];
  downAngle: number;
  upAngle: number;
  contractOnDecrease: boolean;
  keyPostureTips: string[];
  animationType: AnimationType;
  poseKey: PoseKey;
  videoGuideText: string;
}

export interface SplitDayPlan {
  day: number;
  title: string;
  muscles: MuscleGroup[];
  focusLabel: string;
}

export const SIX_DAY_SPLIT: SplitDayPlan[] = [
  { day: 1, title: "Day 1", muscles: ["Chest", "Shoulders"], focusLabel: "Chest & Shoulders" },
  { day: 2, title: "Day 2", muscles: ["Legs", "Triceps"], focusLabel: "Legs & Triceps" },
  { day: 3, title: "Day 3", muscles: ["Back", "Biceps"], focusLabel: "Back & Biceps" },
  { day: 4, title: "Day 4", muscles: ["Chest", "Shoulders"], focusLabel: "Chest & Shoulders (Cycle 2)" },
  { day: 5, title: "Day 5", muscles: ["Legs", "Triceps"], focusLabel: "Legs & Triceps (Cycle 2)" },
  { day: 6, title: "Day 6", muscles: ["Back", "Biceps"], focusLabel: "Back & Biceps (Cycle 2)" },
];

export const MUSCLE_GROUPS: readonly ("All" | MuscleGroup)[] = [
  "All",
  "Chest",
  "Shoulders",
  "Legs",
  "Triceps",
  "Back",
  "Biceps",
  "Mix",
] as const;

const ex = (
  id: string,
  name: string,
  muscleGroup: MuscleGroup,
  equipment: string,
  difficulty: "Beginner" | "Intermediate" | "Advanced",
  recommendedSets: string,
  idealAngle: string,
  jointTriplet: [number, number, number],
  downAngle: number,
  upAngle: number,
  contractOnDecrease: boolean,
  animationType: AnimationType,
  poseKey: PoseKey,
  keyPostureTips: string[],
  videoGuideText: string,
): ExerciseItem => ({
  id,
  name,
  muscleGroup,
  equipment,
  difficulty,
  recommendedSets,
  idealAngle,
  jointTriplet,
  downAngle,
  upAngle,
  contractOnDecrease,
  animationType,
  poseKey,
  keyPostureTips,
  videoGuideText,
});

export const EXERCISES_DATABASE: ExerciseItem[] = [
  // ================= CHEST (8) =================
  ex("chest-bench-press", "Flat Barbell Bench Press", "Chest", "Flat Bench + Barbell", "Intermediate", "4 Sets x 8-12 Reps", "Elbow flexion: 85° at chest, 170° lockout", [11, 13, 15], 90, 160, true, "press", "bench_press", ["Retract shoulder blades onto the bench", "Lower bar to mid-chest with 45° elbow tuck"], "Lie flat on the bench, lower the barbell to mid-chest, and press upward to full lockout."),
  ex("chest-incline-db", "Incline Dumbbell Press", "Chest", "Incline Bench + Dumbbells", "Intermediate", "4 Sets x 10-12 Reps", "Elbow flexion: 85° bottom, 165° top", [11, 13, 15], 90, 155, true, "press", "incline_press", ["Set bench to 30°-45° incline", "Keep wrists stacked directly over elbows"], "Press dumbbells up over your upper chest and lower slowly until elbows reach 90°."),
  ex("chest-machine-press", "Seated Chest Press Machine", "Chest", "Chest Press Machine", "Beginner", "3 Sets x 12-15 Reps", "Elbow flexion: 90° start, 165° push", [11, 13, 15], 95, 160, true, "press", "incline_press", ["Adjust seat so handles align with mid-chest", "Keep back flat against the pad"], "Push handles forward smoothly without locking elbows harshly, then control the return."),
  ex("chest-cable-fly", "Standing Cable Chest Fly", "Chest", "Dual Cable Machine", "Intermediate", "3 Sets x 12-15 Reps", "Shoulder horizontal adduction: 150° to 45°", [11, 13, 15], 145, 165, true, "extension", "chest_fly", ["Maintain a slight 15° bend in elbows", "Squeeze pectorals at the center"], "Step forward into a split stance and bring cable handles together in a wide hugging arc."),
  ex("chest-pec-deck", "Pec Deck Machine Fly", "Chest", "Pec Deck Machine", "Beginner", "3 Sets x 12-15 Reps", "Elbow-shoulder arc: 90° open to center", [11, 13, 15], 100, 155, true, "extension", "chest_fly", ["Keep chest lifted and shoulders down", "Avoid letting arms drift behind torso"], "Bring the pads together in front of your chest, pause 1 second, and return slowly."),
  ex("chest-db-fly", "Flat Dumbbell Flyes", "Chest", "Flat Bench + Dumbbells", "Intermediate", "3 Sets x 12 Reps", "Soft elbow bend: 145° throughout", [11, 13, 15], 135, 160, true, "extension", "chest_fly", ["Lower dumbbells in a wide arc until chest stretches", "Do not drop elbows below bench level"], "Open arms wide with a soft elbow bend, then squeeze chest to bring dumbbells back together."),
  ex("chest-pushup", "Standard Push-ups", "Chest", "Bodyweight / Mat", "Beginner", "4 Sets x 15 Reps", "Elbow flexion: 90° at bottom", [11, 13, 15], 95, 155, true, "press", "pushup", ["Keep body in a rigid plank line", "Tuck elbows at 45°"], "Lower chest to the mat until elbows hit 90°, then press back to plank."),
  ex("chest-decline-press", "Decline Bench Press", "Chest", "Decline Bench + Barbell", "Advanced", "3 Sets x 10 Reps", "Elbow flexion: 85° at lower chest", [11, 13, 15], 90, 160, true, "press", "bench_press", ["Lock ankles securely under pads", "Lower bar to lower pectoral line"], "Lower barbell under control to lower chest and drive straight up."),

  // ================= SHOULDERS (8) =================
  ex("sh-ohp", "Seated Dumbbell Shoulder Press", "Shoulders", "Upright Bench + Dumbbells", "Intermediate", "4 Sets x 10-12 Reps", "Elbow flexion: 85° at ears to 170° overhead", [11, 13, 15], 90, 160, true, "press", "shoulder_press", ["Keep core braced and back against pad", "Do not arch lower back"], "Press dumbbells overhead until arms are nearly straight, then lower to ear level."),
  ex("sh-machine-press", "Shoulder Press Machine", "Shoulders", "Shoulder Press Machine", "Beginner", "3 Sets x 12 Reps", "Elbow flexion: 90° to 165°", [11, 13, 15], 95, 160, true, "press", "shoulder_press", ["Align handles with shoulder height", "Keep head neutral against headrest"], "Press handles straight overhead and lower slowly without slamming the stack."),
  ex("sh-lateral-raise", "Dumbbell Lateral Raises", "Shoulders", "Dumbbells", "Beginner", "4 Sets x 15 Reps", "Shoulder abduction: 20° to 85°", [23, 11, 13], 80, 30, false, "extension", "lateral_raise", ["Lead with elbows, not wrists", "Stop at shoulder height"], "Raise dumbbells out to your sides until parallel to the floor, then lower slowly."),
  ex("sh-cable-lateral", "Cable Lateral Raise", "Shoulders", "Cable Machine", "Intermediate", "3 Sets x 15 Reps", "Shoulder abduction: 15° to 85°", [23, 11, 13], 80, 25, false, "extension", "lateral_raise", ["Stand sideways to the pulley", "Keep torso completely still"], "Sweep the cable handle out to shoulder height for constant deltoid tension."),
  ex("sh-front-raise", "Dumbbell Front Raises", "Shoulders", "Dumbbells", "Beginner", "3 Sets x 12 Reps", "Shoulder flexion: 20° to 90°", [23, 11, 13], 85, 25, false, "extension", "lateral_raise", ["Avoid swinging torso", "Control the lowering phase"], "Lift dumbbells straight in front of you to shoulder height and lower smoothly."),
  ex("sh-face-pull", "Cable Face Pulls", "Shoulders", "Cable Rope Machine", "Beginner", "3 Sets x 15 Reps", "Elbow flexion: 155° to 80°", [11, 13, 15], 85, 150, true, "row", "cable_row", ["Pull rope toward forehead", "Externally rotate shoulders at peak"], "Pull the rope toward your face while flaring elbows high to hit rear delts."),
  ex("sh-reverse-pec", "Reverse Pec Deck Fly", "Shoulders", "Pec Deck Machine", "Beginner", "3 Sets x 15 Reps", "Rear delt sweep: 150°", [11, 13, 15], 135, 165, true, "extension", "lateral_raise", ["Keep chest pressed against pad", "Pull with rear delts, not traps"], "Sweep handles back in a wide arc until arms align with your torso."),
  ex("sh-pike-pushup", "Pike Push-ups", "Shoulders", "Bodyweight", "Intermediate", "3 Sets x 10-12 Reps", "Elbow flexion: 90°", [11, 13, 15], 95, 155, true, "press", "pushup", ["Form an inverted V with hips high", "Lower head forward of hands"], "Lower crown toward the floor until elbows bend 90°, then press back up."),

  // ================= LEGS (8) =================
  ex("legs-squats", "Barbell Back Squats", "Legs", "Squat Rack + Barbell", "Intermediate", "4 Sets x 10-12 Reps", "Knee flexion: 85° - 95° at bottom", [23, 25, 27], 100, 160, true, "squat", "squat", ["Keep chest proud and spine neutral", "Drive knees out over toes"], "Sit hips back and down until thighs are parallel, then drive through heels."),
  ex("legs-leg-press", "45° Leg Press Machine", "Legs", "Leg Press Machine", "Beginner", "4 Sets x 12-15 Reps", "Knee flexion: 85° to 165°", [23, 25, 27], 95, 155, true, "squat", "leg_press", ["Keep lower back glued to the pad", "Never lock knees out aggressively"], "Lower the sled until knees reach 90°, then press through mid-foot and heels."),
  ex("legs-extension", "Seated Leg Extension Machine", "Legs", "Leg Extension Machine", "Beginner", "3 Sets x 15 Reps", "Knee extension: 90° to 170°", [23, 25, 27], 160, 100, false, "extension", "leg_extension", ["Align knee joint with machine pivot", "Squeeze quads at top for 1 second"], "Extend legs smoothly to full contraction, then lower under control."),
  ex("legs-curl", "Lying / Seated Leg Curl Machine", "Legs", "Leg Curl Machine", "Beginner", "3 Sets x 12-15 Reps", "Knee flexion: 165° to 70°", [23, 25, 27], 85, 155, true, "curl", "leg_extension", ["Keep hips pressed into the pad", "Curl heels toward glutes"], "Flex knees to bring pad toward glutes, squeeze hamstrings, and lower slowly."),
  ex("legs-lunges", "Dumbbell Walking Lunges", "Legs", "Dumbbells", "Intermediate", "3 Sets x 12 Reps / leg", "Both knees at 90°", [23, 25, 27], 100, 160, true, "squat", "lunge", ["Keep torso upright", "Back knee hovers 1 inch off floor"], "Step forward into a 90° lunge and drive through front heel to stand."),
  ex("legs-goblet", "Dumbbell Goblet Squats", "Legs", "Dumbbell", "Beginner", "3 Sets x 15 Reps", "Knee flexion: 85°", [23, 25, 27], 95, 160, true, "squat", "squat", ["Hold dumbbell tight against chest", "Keep elbows inside knees at bottom"], "Squat deep between your knees and stand tall."),
  ex("legs-rdl", "Dumbbell Romanian Deadlift", "Legs", "Dumbbells", "Intermediate", "3 Sets x 12 Reps", "Hip hinge: 170° to 95°", [11, 23, 25], 105, 165, true, "row", "barbell_row", ["Keep slight knee bend and flat back", "Push hips straight back"], "Hinge at hips lowering dumbbells along shins, then drive hips forward."),
  ex("legs-calf", "Standing Calf Raise Machine", "Legs", "Calf Raise Machine", "Beginner", "4 Sets x 20 Reps", "Ankle plantarflexion", [23, 25, 27], 165, 175, false, "extension", "squat", ["Pause at bottom stretch", "Rise high onto big toes"], "Lower heels for a full stretch, then press up onto toes and hold."),

  // ================= TRICEPS (8) =================
  ex("tri-pushdown", "Cable Tricep Rope Pushdown", "Triceps", "Cable Machine + Rope", "Beginner", "4 Sets x 12-15 Reps", "Elbow extension: 75° to 170°", [11, 13, 15], 160, 90, false, "extension", "tricep_pushdown", ["Pin elbows to your sides", "Spread rope apart at the bottom"], "Push the rope downward until arms are straight, squeezing triceps hard."),
  ex("tri-bar-pushdown", "Straight-Bar Cable Pushdown", "Triceps", "Cable Machine + Bar", "Beginner", "3 Sets x 12 Reps", "Elbow extension: 80° to 170°", [11, 13, 15], 160, 90, false, "extension", "tricep_pushdown", ["Keep torso upright", "Only forearms should move"], "Press the bar down to full lockout and control the return to 90°."),
  ex("tri-dips", "Bench Tricep Dips", "Triceps", "Flat Bench", "Beginner", "3 Sets x 12-15 Reps", "Elbow flexion: 90° at bottom", [11, 13, 15], 95, 160, true, "extension", "tricep_dip", ["Keep back close to bench", "Point elbows straight behind you"], "Lower hips until elbows hit 90°, then press back up."),
  ex("tri-skullcrusher", "EZ-Bar Skullcrushers", "Triceps", "Flat Bench + Barbell", "Intermediate", "3 Sets x 10-12 Reps", "Elbow flexion: 75° to 170°", [11, 13, 15], 85, 160, true, "extension", "skullcrusher", ["Keep upper arms slightly angled back", "Lower bar toward forehead"], "Bend elbows to lower the bar, then extend arms to lockout."),
  ex("tri-overhead-db", "Overhead Dumbbell Extension", "Triceps", "Bench + Dumbbell", "Intermediate", "3 Sets x 12 Reps", "Elbow flexion: 75° to 170°", [11, 13, 15], 85, 160, true, "extension", "skullcrusher", ["Keep elbows pointing forward", "Stretch long head at bottom"], "Lower dumbbell behind head and extend straight overhead."),
  ex("tri-close-bench", "Close-Grip Barbell Bench Press", "Triceps", "Flat Bench + Barbell", "Intermediate", "3 Sets x 10 Reps", "Elbow flexion: 85° to 170°", [11, 13, 15], 90, 160, true, "press", "bench_press", ["Grip shoulder-width apart", "Keep elbows tucked close to ribs"], "Lower bar to lower chest and press up using triceps."),
  ex("tri-kickback", "Dumbbell Tricep Kickbacks", "Triceps", "Bench + Dumbbell", "Beginner", "3 Sets x 12 Reps", "Elbow extension: 90° to 170°", [11, 13, 15], 160, 95, false, "extension", "barbell_row", ["Keep upper arm parallel to floor", "Extend forearm straight back"], "Hinge forward, lock upper arm in place, and kick dumbbell back."),
  ex("tri-machine-dip", "Seated Dip Machine", "Triceps", "Dip Machine", "Beginner", "3 Sets x 12-15 Reps", "Elbow flexion: 90° to 165°", [11, 13, 15], 95, 160, true, "extension", "tricep_dip", ["Keep shoulders depressed", "Avoid leaning too far forward"], "Press handles downward until arms are extended."),

  // ================= BACK (8) =================
  ex("back-lat-pulldown", "Wide-Grip Lat Pulldown", "Back", "Lat Pulldown Machine", "Beginner", "4 Sets x 10-12 Reps", "Elbow flexion: 165° to 75°", [11, 13, 15], 85, 155, true, "row", "lat_pulldown", ["Pull bar to upper chest", "Drive elbows down toward hips"], "Pull the bar down to your upper chest while squeezing your lats."),
  ex("back-cable-row", "Seated Cable Row", "Back", "Seated Row Machine", "Beginner", "4 Sets x 12 Reps", "Elbow flexion: 160° to 80°", [11, 13, 15], 85, 155, true, "row", "cable_row", ["Keep chest tall and spine neutral", "Pull handle to lower ribs"], "Row the handle toward your stomach, squeezing shoulder blades together."),
  ex("back-barbell-row", "Bent-Over Barbell Row", "Back", "Barbell", "Intermediate", "4 Sets x 8-10 Reps", "Elbow flexion: 160° to 80°", [11, 13, 15], 85, 155, true, "row", "barbell_row", ["Hinge 45° with flat back", "Pull bar to belly button"], "Row the barbell into your midsection and lower under control."),
  ex("back-one-arm-db", "Single-Arm Dumbbell Row", "Back", "Flat Bench + Dumbbell", "Beginner", "3 Sets x 12 Reps / side", "Elbow flexion: 160° to 75°", [11, 13, 15], 85, 155, true, "row", "barbell_row", ["Support one hand and knee on bench", "Pull elbow toward hip"], "Drive dumbbell up toward your hip without twisting your torso."),
  ex("back-tbar-row", "T-Bar / Chest-Supported Row", "Back", "Row Machine", "Intermediate", "3 Sets x 10-12 Reps", "Elbow flexion: 160° to 80°", [11, 13, 15], 85, 155, true, "row", "cable_row", ["Keep chest pressed against pad", "Pause 1 second at top"], "Pull handles back smoothly to engage mid-back and rhomboids."),
  ex("back-straight-arm", "Straight-Arm Cable Pulldown", "Back", "Cable Machine", "Beginner", "3 Sets x 15 Reps", "Shoulder extension: 150° to 30°", [23, 11, 13], 35, 120, true, "extension", "tricep_pushdown", ["Keep arms nearly straight", "Press bar down to thighs"], "Sweep the bar down in an arc using your lats."),
  ex("back-pullup", "Assisted Pull-up Machine", "Back", "Assisted Pull-up Machine", "Intermediate", "3 Sets x 8-12 Reps", "Elbow flexion: 165° to 70°", [11, 13, 15], 80, 155, true, "row", "lat_pulldown", ["Start from full hang", "Pull chin above bar"], "Pull yourself up smoothly by driving elbows down."),
  ex("back-superman", "Hyperextension / Superman", "Back", "Back Extension Bench / Mat", "Beginner", "3 Sets x 15 Reps", "Torso-hip extension: 165°+", [11, 23, 25], 165, 140, false, "plank", "plank", ["Keep neck neutral", "Squeeze lower back and glutes"], "Extend torso smoothly until aligned with legs."),

  // ================= BICEPS (8) =================
  ex("bi-db-curl", "Standing Dumbbell Bicep Curls", "Biceps", "Dumbbells", "Beginner", "4 Sets x 12 Reps", "Elbow flexion: 160° to 45°", [11, 13, 15], 60, 150, true, "curl", "bicep_curl", ["Pin elbows to your sides", "Supinate wrists at the top"], "Curl dumbbells up to shoulder height without swinging your back."),
  ex("bi-barbell-curl", "Standing Barbell Curl", "Biceps", "Barbell", "Intermediate", "3 Sets x 10-12 Reps", "Elbow flexion: 160° to 45°", [11, 13, 15], 60, 150, true, "curl", "bicep_curl", ["Grip shoulder-width", "Control the 2-second descent"], "Curl the barbell smoothly to upper chest, then lower to full stretch."),
  ex("bi-hammer", "Dumbbell Hammer Curls", "Biceps", "Dumbbells", "Beginner", "3 Sets x 12 Reps", "Elbow flexion: 160° to 50°", [11, 13, 15], 65, 150, true, "curl", "hammer_curl", ["Keep palms facing each other", "Lock elbows at sides"], "Curl dumbbells with a neutral grip to build biceps and forearms."),
  ex("bi-preacher", "Preacher Curl Machine / Bench", "Biceps", "Preacher Bench + EZ-Bar", "Intermediate", "3 Sets x 10-12 Reps", "Elbow flexion: 155° to 45°", [11, 13, 15], 60, 145, true, "curl", "preacher_curl", ["Rest back of arms flat on pad", "Do not bounce at the bottom"], "Curl weight up from the pad and lower slowly."),
  ex("bi-cable-curl", "Standing Cable Bicep Curl", "Biceps", "Cable Machine + Bar", "Beginner", "3 Sets x 12-15 Reps", "Elbow flexion: 160° to 45°", [11, 13, 15], 60, 150, true, "curl", "bicep_curl", ["Stand 1 step back from pulley", "Keep elbows fixed"], "Curl cable bar upward for constant tension throughout the rep."),
  ex("bi-incline-curl", "Incline Bench Dumbbell Curl", "Biceps", "Incline Bench + Dumbbells", "Intermediate", "3 Sets x 10-12 Reps", "Elbow flexion: 165° to 45°", [11, 13, 15], 60, 150, true, "curl", "preacher_curl", ["Set bench to 45°", "Let arms hang straight down"], "Curl dumbbells from a deep stretched position."),
  ex("bi-concentration", "Seated Concentration Curl", "Biceps", "Flat Bench + Dumbbell", "Beginner", "3 Sets x 12 Reps / arm", "Elbow flexion: 160° to 40°", [11, 13, 15], 55, 145, true, "curl", "preacher_curl", ["Brace elbow against inner thigh", "Squeeze peak for 1 second"], "Curl dumbbell straight toward shoulder with zero momentum."),
  ex("bi-chinup", "Underhand Chin-ups", "Biceps", "Pull-up Bar", "Advanced", "3 Sets x 8-10 Reps", "Elbow flexion: 165° to 50°", [11, 13, 15], 65, 150, true, "curl", "lat_pulldown", ["Palms facing toward you", "Pull chest to bar"], "Pull body upward using biceps and lats."),

  // ================= MIX (4) =================
  ex("mix-thruster", "Dumbbell Squat-to-Press Thruster", "Mix", "Dumbbells", "Intermediate", "3 Sets x 12 Reps", "Squat knee: 95° -> Overhead press", [23, 25, 27], 100, 160, true, "squat", "squat", ["Squat to parallel", "Drive up into overhead press"], "Squat down with dumbbells at shoulders, then stand and press overhead."),
  ex("mix-plank-tap", "Plank Shoulder Taps", "Mix", "Bodyweight / Mat", "Intermediate", "3 Sets x 20 Taps", "Torso-hip line: 170°-180°", [11, 23, 27], 155, 175, false, "plank", "plank", ["Keep hips square to floor", "Brace core tightly"], "Hold a high plank and alternate tapping opposite shoulders."),
];
