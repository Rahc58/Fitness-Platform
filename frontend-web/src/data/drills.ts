export type MuscleGroup =
  | "Chest"
  | "Back"
  | "Shoulders"
  | "Biceps"
  | "Triceps"
  | "Legs"
  | "Core";

export type ExercisePhaseId = "setup" | "eccentric" | "hold" | "concentric";

export interface ExercisePhase {
  id: ExercisePhaseId;
  label: string;
  instruction: string;
  targetAngle: string;
}

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  recommendedSets: string;
  targetSets: number;
  targetReps: number;
  targetDurationSeconds: number;
  mode: "reps" | "timed";
  idealAngle: string;
  keyPostureTips: string[];
  animationType: "squat" | "press" | "row" | "curl" | "extension" | "plank";
  videoGuideText: string;
  phases: [ExercisePhase, ExercisePhase, ExercisePhase, ExercisePhase];
}

export const MUSCLE_GROUPS = [
  "All",
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Legs",
  "Core",
] as const;

const phaseLabels: Array<{ id: ExercisePhaseId; label: string }> = [
  { id: "setup", label: "1. Setup" },
  { id: "eccentric", label: "2. Lower / extend" },
  { id: "hold", label: "3. Controlled pause" },
  { id: "concentric", label: "4. Return" },
];

type PhaseDetails = [string, string, string, string];

function makePhases(
  instructions: PhaseDetails,
  targetAngles: PhaseDetails,
): ExerciseItem["phases"] {
  return phaseLabels.map((phase, index) => ({
    ...phase,
    instruction: instructions[index],
    targetAngle: targetAngles[index],
  })) as ExerciseItem["phases"];
}

function drill(
  exercise: Omit<ExerciseItem, "phases"> & {
    phaseInstructions: PhaseDetails;
    phaseAngles: PhaseDetails;
  },
): ExerciseItem {
  const { phaseInstructions, phaseAngles, ...item } = exercise;
  return { ...item, phases: makePhases(phaseInstructions, phaseAngles) };
}

export const EXERCISES_DATABASE: ExerciseItem[] = [
  drill({
    id: "chest-pushup",
    name: "Standard Push-ups",
    muscleGroup: "Chest",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    recommendedSets: "3 sets x 12 reps",
    targetSets: 3,
    targetReps: 12,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Elbows bend near 90 degrees; keep a straight head-to-heel line.",
    keyPostureTips: [
      "Place hands slightly wider than shoulders.",
      "Keep elbows angled back rather than flared out.",
      "Brace your core and keep hips level.",
    ],
    animationType: "press",
    videoGuideText: "Lower with control, pause briefly, then press the floor away without letting your hips sag.",
    phaseInstructions: [
      "Set hands under or just wider than shoulders and brace your body.",
      "Bend your elbows and lower your chest as one straight unit.",
      "Pause near the floor while keeping your neck neutral.",
      "Press through both palms to return to the start position.",
    ],
    phaseAngles: [
      "Wrists under shoulders; body aligned.",
      "Elbows approach 90 degrees.",
      "Maintain a straight trunk.",
      "Elbows extend smoothly without locking forcefully.",
    ],
  }),
  drill({
    id: "chest-diamond",
    name: "Diamond Push-ups",
    muscleGroup: "Chest",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    recommendedSets: "3 sets x 10 reps",
    targetSets: 3,
    targetReps: 10,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Keep elbows close; use a comfortable depth and wrist position.",
    keyPostureTips: [
      "Bring hands close beneath your chest only if wrists feel comfortable.",
      "Keep elbows tracking back beside your torso.",
      "Maintain a firm, straight trunk.",
    ],
    animationType: "press",
    videoGuideText: "Use a close-hand push-up position, descend slowly, then press up while keeping your elbows controlled.",
    phaseInstructions: [
      "Set hands close together beneath the chest and brace.",
      "Lower slowly with elbows tracking back.",
      "Pause at a comfortable depth without collapsing.",
      "Press up while keeping your shoulders away from your ears.",
    ],
    phaseAngles: [
      "Hands close and wrists comfortable.",
      "Elbows bend in a controlled range.",
      "Keep the torso aligned.",
      "Return to a stable, straight-arm position.",
    ],
  }),
  drill({
    id: "back-pullup",
    name: "Wide Grip Pull-ups / Inverted Rows",
    muscleGroup: "Back",
    equipment: "Pull-up bar / suspension",
    difficulty: "Intermediate",
    recommendedSets: "3 sets x 8 reps",
    targetSets: 3,
    targetReps: 8,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Use a pain-free shoulder range; avoid swinging or forcing chin clearance.",
    keyPostureTips: [
      "Begin by setting your shoulder blades down and back.",
      "Drive elbows toward your sides.",
      "Lower under control; use a supported row variation if needed.",
    ],
    animationType: "row",
    videoGuideText: "Pull with a steady torso and lower slowly. Choose an assisted or inverted-row variation if needed.",
    phaseInstructions: [
      "Choose a secure bar or suspension setup and grip comfortably.",
      "Pull by driving elbows down and back without swinging.",
      "Pause at a controlled position without straining your shoulders.",
      "Lower smoothly to the starting position.",
    ],
    phaseAngles: [
      "Shoulders comfortable and engaged.",
      "Elbows travel toward the ribs.",
      "Avoid shrugging or neck strain.",
      "Return to a controlled hang or row start.",
    ],
  }),
  drill({
    id: "back-superman",
    name: "Prone Hyperextension (Superman Hold)",
    muscleGroup: "Back",
    equipment: "Bodyweight / mat",
    difficulty: "Beginner",
    recommendedSets: "3 sets x 20 sec",
    targetSets: 3,
    targetReps: 0,
    targetDurationSeconds: 20,
    mode: "timed",
    idealAngle: "Use a small, comfortable lift; avoid forcing the low back into extension.",
    keyPostureTips: [
      "Lie face down and keep your neck in line with your spine.",
      "Lift arms and legs only as high as comfortable.",
      "Stop if you feel sharp or worsening back pain.",
    ],
    animationType: "plank",
    videoGuideText: "Lift gently, hold while breathing steadily, then lower with control. A small range is enough.",
    phaseInstructions: [
      "Lie face down with your neck neutral and abdomen gently braced.",
      "Lift arms and legs a small distance from the floor.",
      "Hold the comfortable position while breathing normally.",
      "Lower your limbs slowly and relax.",
    ],
    phaseAngles: [
      "Neck aligned with the spine.",
      "Use a small back-extension range.",
      "Avoid pinching or excessive arching.",
      "Return to neutral without dropping.",
    ],
  }),
  drill({
    id: "shoulder-pike",
    name: "Pike Push-ups (Deltoid Press)",
    muscleGroup: "Shoulders",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    recommendedSets: "3 sets x 8 reps",
    targetSets: 3,
    targetReps: 8,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Use a comfortable shoulder and elbow range; keep hips lifted.",
    keyPostureTips: [
      "Set hips high in an inverted V.",
      "Lower your head between your hands with control.",
      "Press away without collapsing through the shoulders.",
    ],
    animationType: "press",
    videoGuideText: "Bend your elbows to lower your head between your hands, then press back to the pike position.",
    phaseInstructions: [
      "Set hands firmly and lift hips into a comfortable pike.",
      "Bend elbows and lower the head between the hands.",
      "Pause briefly before the shoulders lose control.",
      "Press the floor away and return to the pike.",
    ],
    phaseAngles: [
      "Hips lifted; hands stable.",
      "Elbows bend within a pain-free range.",
      "Shoulders remain active.",
      "Return to a stable pike position.",
    ],
  }),
  drill({
    id: "biceps-chinup",
    name: "Underhand Grip Chin-ups",
    muscleGroup: "Biceps",
    equipment: "Pull-up bar",
    difficulty: "Intermediate",
    recommendedSets: "3 sets x 8 reps",
    targetSets: 3,
    targetReps: 8,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Use an assisted variation and comfortable elbow range when needed.",
    keyPostureTips: [
      "Use a secure bar and a comfortable underhand grip.",
      "Avoid kicking or swinging to create momentum.",
      "Lower slowly; use assistance if you cannot control the descent.",
    ],
    animationType: "curl",
    videoGuideText: "Pull smoothly without swinging, pause briefly, and lower under control. Assisted chin-ups are a good option.",
    phaseInstructions: [
      "Take a secure underhand grip and engage your shoulders.",
      "Pull upward smoothly without swinging.",
      "Pause only at a comfortable top position.",
      "Lower slowly to the starting position.",
    ],
    phaseAngles: [
      "Shoulders engaged, elbows comfortably extended.",
      "Elbows bend as you rise.",
      "Avoid shrugging or neck reach.",
      "Return to a controlled hang.",
    ],
  }),
  drill({
    id: "biceps-isometric",
    name: "Isometric Towel / Tension Bicep Curls",
    muscleGroup: "Biceps",
    equipment: "Towel / resistance band",
    difficulty: "Beginner",
    recommendedSets: "3 sets x 10 reps",
    targetSets: 3,
    targetReps: 10,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Keep elbows near your sides and work in a comfortable range.",
    keyPostureTips: [
      "Keep your torso tall and elbows close to your sides.",
      "Use smooth tension rather than jerking the towel.",
      "Release resistance gradually.",
    ],
    animationType: "curl",
    videoGuideText: "Create gentle resistance with a towel or band, curl steadily, then return slowly.",
    phaseInstructions: [
      "Stand tall and hold the towel or band with light tension.",
      "Curl your hands upward while keeping elbows close.",
      "Pause at a comfortable contraction.",
      "Lower slowly and release tension safely.",
    ],
    phaseAngles: [
      "Elbows near the sides.",
      "Bend elbows without swinging.",
      "Hold a comfortable mid-range.",
      "Return smoothly to the start.",
    ],
  }),
  drill({
    id: "triceps-dips",
    name: "Bench / Chair Tricep Dips",
    muscleGroup: "Triceps",
    equipment: "Stable bench / chair",
    difficulty: "Beginner",
    recommendedSets: "3 sets x 10 reps",
    targetSets: 3,
    targetReps: 10,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Keep depth shallow and pain-free; stop if shoulders feel strained.",
    keyPostureTips: [
      "Use a stable support that cannot slide.",
      "Keep shoulders down and elbows pointing back.",
      "Bend elbows only as far as comfortable.",
    ],
    animationType: "extension",
    videoGuideText: "Bend your elbows a comfortable amount, then press through your hands. A close-grip wall push-up is an easier alternative.",
    phaseInstructions: [
      "Set hands on a stable support and keep shoulders relaxed.",
      "Bend elbows slightly and lower only to a comfortable depth.",
      "Pause before shoulder discomfort or strain.",
      "Press through your hands to return upright.",
    ],
    phaseAngles: [
      "Shoulders down and stable.",
      "Use a shallow elbow bend.",
      "Do not force a deep shoulder stretch.",
      "Return to a comfortable arm position.",
    ],
  }),
  drill({
    id: "triceps-overhead",
    name: "Bodyweight Tricep Extensions",
    muscleGroup: "Triceps",
    equipment: "Wall / stable counter",
    difficulty: "Intermediate",
    recommendedSets: "3 sets x 10 reps",
    targetSets: 3,
    targetReps: 10,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Keep elbows controlled and scale the body angle to your ability.",
    keyPostureTips: [
      "Use a stable wall or counter and step close enough to control the load.",
      "Bend at the elbows while keeping your body aligned.",
      "Press away smoothly; do not lock elbows forcefully.",
    ],
    animationType: "extension",
    videoGuideText: "Bend your elbows to bring your forehead toward your hands, then press away while maintaining a straight body.",
    phaseInstructions: [
      "Place hands on a stable surface and brace your body.",
      "Bend elbows while keeping them directed forward.",
      "Pause at a comfortable depth.",
      "Press away to return to the start.",
    ],
    phaseAngles: [
      "Body aligned and hands stable.",
      "Elbows bend in a controlled line.",
      "Shoulders stay comfortable.",
      "Extend arms without snapping the elbows.",
    ],
  }),
  drill({
    id: "legs-squats",
    name: "Deep Bodyweight Squats",
    muscleGroup: "Legs",
    equipment: "Bodyweight",
    difficulty: "Beginner",
    recommendedSets: "3 sets x 12 reps",
    targetSets: 3,
    targetReps: 12,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Choose a depth that keeps balance and knees comfortable.",
    keyPostureTips: [
      "Stand with feet around shoulder-width and toes slightly out.",
      "Keep your whole foot grounded and knees tracking with toes.",
      "Stand by pushing the floor away; do not force depth.",
    ],
    animationType: "squat",
    videoGuideText: "Sit your hips back and down to a comfortable depth, then stand tall with control.",
    phaseInstructions: [
      "Stand with feet comfortable and brace gently.",
      "Bend hips and knees while keeping your feet grounded.",
      "Pause at a depth you can control without pain.",
      "Push through the floor and stand tall.",
    ],
    phaseAngles: [
      "Feet grounded; knees soft.",
      "Knees track in line with toes.",
      "Maintain balance and a comfortable depth.",
      "Return to standing without locking forcefully.",
    ],
  }),
  drill({
    id: "legs-lunges",
    name: "Alternating Walking Lunges",
    muscleGroup: "Legs",
    equipment: "Bodyweight",
    difficulty: "Intermediate",
    recommendedSets: "3 sets x 8 reps",
    targetSets: 3,
    targetReps: 8,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Use a shorter step and shallow depth if balance or knees need it.",
    keyPostureTips: [
      "Take a step length that lets you stay balanced.",
      "Keep your front knee tracking in line with your toes.",
      "Use a wall or chair for support if needed.",
    ],
    animationType: "squat",
    videoGuideText: "Step back or forward, lower only as far as comfortable, and return to standing with control.",
    phaseInstructions: [
      "Stand tall near a stable support if you need balance.",
      "Step into a lunge and bend both knees within a comfortable range.",
      "Pause while keeping your torso steady.",
      "Push through your feet to return to standing.",
    ],
    phaseAngles: [
      "Feet stable and posture tall.",
      "Front knee tracks with the toes.",
      "Keep balance; avoid forcing a 90-degree angle.",
      "Return to standing smoothly.",
    ],
  }),
  drill({
    id: "legs-calf-raises",
    name: "Single-Leg & Double Calf Raises",
    muscleGroup: "Legs",
    equipment: "Floor / stable support",
    difficulty: "Beginner",
    recommendedSets: "3 sets x 15 reps",
    targetSets: 3,
    targetReps: 15,
    targetDurationSeconds: 0,
    mode: "reps",
    idealAngle: "Use a comfortable ankle range and steady balance.",
    keyPostureTips: [
      "Hold a stable support if balance is uncertain.",
      "Rise smoothly through the balls of your feet.",
      "Lower your heels slowly without bouncing.",
    ],
    animationType: "extension",
    videoGuideText: "Rise onto your toes, pause briefly, then lower slowly. Start with both feet before trying single-leg raises.",
    phaseInstructions: [
      "Stand tall and use a support if needed.",
      "Rise smoothly onto the balls of both feet.",
      "Pause at a comfortable height.",
      "Lower your heels slowly to the floor.",
    ],
    phaseAngles: [
      "Balance steady; ankles neutral.",
      "Ankles plantarflex comfortably.",
      "Avoid rolling your ankles outward.",
      "Lower with control and no bounce.",
    ],
  }),
  drill({
    id: "core-plank",
    name: "Forearm Plank",
    muscleGroup: "Core",
    equipment: "Bodyweight / mat",
    difficulty: "Beginner",
    recommendedSets: "3 sets x 20 sec",
    targetSets: 3,
    targetReps: 0,
    targetDurationSeconds: 20,
    mode: "timed",
    idealAngle: "Keep shoulders, hips, and ankles in a comfortable straight line.",
    keyPostureTips: [
      "Set elbows under shoulders and press gently through your forearms.",
      "Keep ribs and hips level; breathe normally.",
      "Lower your knees to scale the hold or stop if your low back hurts.",
    ],
    animationType: "plank",
    videoGuideText: "Hold a straight, comfortable line while breathing. Use a knee plank if needed; stop before form breaks.",
    phaseInstructions: [
      "Place forearms down and align shoulders above elbows.",
      "Lift knees or keep them down; brace gently and find a straight line.",
      "Hold while breathing steadily and keeping hips level.",
      "Lower knees and rest with control.",
    ],
    phaseAngles: [
      "Elbows beneath shoulders.",
      "Shoulders, hips, and ankles aligned as comfortable.",
      "Keep hips from sagging or lifting.",
      "Release the hold without dropping suddenly.",
    ],
  }),
];

export const WARMUP_MOVEMENTS = [
  "Easy marching in place",
  "Arm circles, forward and backward",
  "Gentle bodyweight squats",
];
