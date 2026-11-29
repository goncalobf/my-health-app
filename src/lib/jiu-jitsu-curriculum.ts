import { additionalJiuJitsuTechniques } from "./jiu-jitsu-techniques";

export const jiuJitsuFormats = {
  gi: {
    name: "Gi",
    focus: "Use collar, sleeve and pant grips to manage distance and create angles.",
  },
  "no-gi": {
    name: "No-Gi",
    focus: "Use frames, wrist ties and underhooks to control space without fabric grips.",
  },
} as const;

export const jiuJitsuLevels = {
  Beginner: "Build reliable escapes, balance and guard recovery.",
  Intermediate: "Connect techniques when your partner changes grips or direction.",
  Advanced: "Build sequences with a second option and a way to recover.",
} as const;

export type JiuJitsuFormat = keyof typeof jiuJitsuFormats;
export type JiuJitsuLevel = keyof typeof jiuJitsuLevels;

export const jiuJitsuCategories = [
  "Movement & standing",
  "Guard",
  "Sweeps",
  "Passing",
  "Top control",
  "Escapes & defense",
] as const;
export type JiuJitsuCategory = (typeof jiuJitsuCategories)[number];

interface JiuJitsuDemonstration {
  videoId: string;
  credit: string;
  startSeconds?: number;
}

export type JiuJitsuTechnique = {
  id: string;
  name: string;
  level: JiuJitsuLevel;
  category: JiuJitsuCategory;
  position: string;
  cues: readonly [string, string];
  example: string;
  drill: string;
  checkpoint: string;
} & (
  | { format: "gi"; demonstrations: { gi: JiuJitsuDemonstration; "no-gi"?: never } }
  | { format: "no-gi"; demonstrations: { gi?: never; "no-gi": JiuJitsuDemonstration } }
  | {
    format: "both";
    demonstrations:
      | { gi: JiuJitsuDemonstration; "no-gi"?: JiuJitsuDemonstration }
      | { gi?: JiuJitsuDemonstration; "no-gi": JiuJitsuDemonstration };
  }
);

export const jiuJitsuTechniques: readonly JiuJitsuTechnique[] = [
  {
    id: "elbow-knee-escape",
    name: "Elbow-knee escape",
    format: "both",
    demonstrations: {
      gi: { videoId: "hOesMnPBWw8", credit: "Ralph Gracie BJJ - San Jose & Santa Clara" },
      "no-gi": { videoId: "Im-V012Q9v0", credit: "Brian Glick" },
    },
    level: "Beginner",
    category: "Escapes & defense",
    position: "Bottom mount",
    cues: ["Keep your elbows close and turn onto one side.", "Move your hips away and connect your elbow and knee before recovering guard."],
    example: "Your partner sits low in mount. You make enough space to catch one ankle in half guard, then recover a knee shield.",
    drill: "Start in low mount. Bottom tries to catch a leg and rebuild guard. Top follows the hips at light resistance. Reset when a knee gets inside.",
    checkpoint: "Recover an inside knee on either side while keeping your elbows connected to your ribs.",
  },
  {
    id: "side-control-recovery",
    name: "Frame and recover guard",
    format: "both",
    demonstrations: {
      gi: { videoId: "s9a3eX-zJlM", credit: "Great Grappling" },
      "no-gi": { videoId: "ob-pB-7B7m8", credit: "BJJ Fanatics", startSeconds: 196 },
    },
    level: "Beginner",
    category: "Escapes & defense",
    position: "Bottom side control",
    cues: ["Build frames at the shoulder line and hip.", "Move your hips away far enough to bring a knee between you and your partner."],
    example: "Your partner settles chest-to-chest after a pass. You frame, slide your hips away and bring your near knee back inside.",
    drill: "Begin in settled side control. Escape to any guard with a knee or foot between both bodies. Pause to check the frame before resetting.",
    checkpoint: "Recover guard against steady pressure while keeping your arms bent and breathing normally.",
  },
  {
    id: "back-escape",
    name: "Back escape to guard",
    format: "both",
    demonstrations: {
      gi: { videoId: "3yNvknnm6ko", credit: "Absolute MMA St Kilda - Melbourne" },
      "no-gi": { videoId: "9TRErC6vbKo", credit: "Absolute MMA St Kilda - Melbourne" },
    },
    level: "Beginner",
    category: "Escapes & defense",
    position: "Bottom back control",
    cues: ["Manage the top hand before trying to remove a hook.", "Work a shoulder toward the mat, then turn in as your hips clear the hook."],
    example: "Your partner starts with a seatbelt and two hooks. You control the top hand, clear one hook and turn to face them in half guard.",
    drill: "Start seated with a loose seatbelt. Top keeps the hooks and bottom works to face them. Keep the round positional and reset when bottom turns in.",
    checkpoint: "Clear the hook and face your partner without giving them mount.",
  },
  {
    id: "collar-sleeve",
    name: "Collar-and-sleeve guard",
    format: "gi",
    demonstrations: {
      gi: { videoId: "PKQEms4w9T4", credit: "JonThomasBJJ" },
    },
    level: "Beginner",
    category: "Guard",
    position: "Open guard",
    cues: ["Use one collar grip and one sleeve grip to keep a connection.", "Keep a foot between you and the passer and follow their direction with your hips."],
    example: "A standing passer steps to your sleeve side. You rotate your hips to face them and replace your foot on their hip.",
    drill: "Let the passer step slowly left or right. Follow them and recover your foot frame each time before they cross your knee line.",
    checkpoint: "Keep facing the passer while they circle in either direction.",
  },
  {
    id: "toreando",
    name: "Toreando pass",
    format: "gi",
    demonstrations: {
      gi: { videoId: "2s5gSFeBdDw", credit: "Troy Skidmore-BJJ Coach" },
    },
    level: "Beginner",
    category: "Passing",
    position: "Standing guard pass",
    cues: ["Control the trouser fabric near the knees and stay balanced over your feet.", "Guide both knees aside and circle toward the space you made before settling."],
    example: "Your partner has both feet off your hips. You guide the knees left, step right and settle as they try to square up.",
    drill: "Start with pant grips against a supine partner. They follow you with their knees at low speed. Circle past and pause in side control.",
    checkpoint: "Get past the knees and stabilize before your partner can bring a knee back inside.",
  },
  {
    id: "scissor-sweep",
    name: "Scissor sweep",
    format: "gi",
    demonstrations: {
      gi: { videoId: "RWSnS3fp4O8", credit: "Howcast" },
    },
    level: "Beginner",
    category: "Sweeps",
    position: "Closed guard sweep",
    cues: ["Use collar-and-sleeve grips to draw your kneeling partner forward.", "Turn onto a hip and use your legs together to redirect their weight to the controlled sleeve side."],
    example: "Your partner shifts weight forward from their heels. You use the sweep and follow the turn all the way to a balanced top position.",
    drill: "Start from closed guard with a kneeling partner. Have them alternate sitting back and leaning forward. Sweep only when their weight comes forward.",
    checkpoint: "Recognize the forward weight shift and settle on top with balance.",
  },
  {
    id: "pummeling",
    name: "Underhook pummeling",
    format: "no-gi",
    demonstrations: {
      "no-gi": { videoId: "kOWLEprbvZQ", credit: "Thunder Plus Wrestling" },
    },
    level: "Beginner",
    category: "Movement & standing",
    position: "Standing clinch",
    cues: ["Keep a staggered base and your elbows near your sides.", "Swim an arm inside for an underhook as the space opens."],
    example: "Your partner swims inside on the right. You stay balanced and recover inside position on the left without pulling on their neck.",
    drill: "Trade slow underhooks in a standing clinch. Pause after each exchange to check posture. Keep both partners standing.",
    checkpoint: "Win back inside position on both sides without crossing your feet.",
  },
  {
    id: "knee-shield",
    name: "Knee-shield half guard",
    format: "both",
    demonstrations: {
      "no-gi": { videoId: "AdGAoMP-GiY", credit: "Brian Glick", startSeconds: 135 },
    },
    level: "Beginner",
    category: "Guard",
    position: "Bottom half guard",
    cues: ["Stay on your side and keep your top knee between your chest and your partner.", "Connect your upper-body frames to the shield before looking for a sweep or guard recovery."],
    example: "The top player starts flattening you. You create room at the shoulder and slide your knee back inside before they settle.",
    drill: "Start with one leg caught. Top slowly closes distance. Bottom rebuilds the shield or recovers full guard. Reset if top clears both legs.",
    checkpoint: "Regain a knee shield even after your partner briefly clears the first frame.",
  },
  {
    id: "butterfly-sweep",
    name: "Butterfly sweep",
    format: "both",
    demonstrations: {
      "no-gi": { videoId: "a2DCxDMZpE8", credit: "Brian Glick" },
    },
    level: "Beginner",
    category: "Sweeps",
    position: "Seated guard sweep",
    cues: ["Use an inside hook and an upper-body connection to move your partner off center.", "Fall to your side and follow the sweep into top position."],
    example: "Your kneeling partner brings their weight forward. You tip them toward the side where their arm is controlled and follow to the top.",
    drill: "Alternate a forward lean with a backward weight shift. Bottom chooses to sweep on the forward lean and stays seated when the weight moves back.",
    checkpoint: "Sweep using angle and timing, then come up without losing your top base.",
  },
  {
    id: "armbar-awareness",
    name: "Armbar recognition",
    format: "both",
    demonstrations: {
      gi: { videoId: "o25GwWMBHCQ", credit: "Greatmats" },
      "no-gi": { videoId: "oDy9eABG280", credit: "FightInfo" },
    },
    level: "Beginner",
    category: "Escapes & defense",
    position: "Submission awareness",
    cues: ["Notice when an elbow separates from your ribs while the rest of your body is pinned.", "Agree on a catch-and-release signal with your partner before starting."],
    example: "Your instructor freezes a mounted armbar setup before extension. You identify the trapped arm, tap and both partners reset.",
    drill: "With your instructor, pause in early setups to identify the threatened arm. Reset at the catch without applying pressure.",
    checkpoint: "Recognize the threat and communicate a tap clearly and early.",
  },
  {
    id: "knee-cut",
    name: "Knee-cut pass",
    format: "both",
    demonstrations: {
      gi: { videoId: "80y0o5fMEKA", credit: "ART OF JIU JITSU", startSeconds: 330 },
      "no-gi": { videoId: "YApn_wTXfYQ", credit: "Less Impressed More Involved BJJ", startSeconds: 296 },
    },
    level: "Intermediate",
    category: "Passing",
    position: "Half guard passing",
    cues: ["Secure inside upper-body control before cutting across the thigh.", "Clear the trapped foot and settle before moving on."],
    example: "The bottom player starts turning in for an underhook. You recover inside control and finish the pass when their shoulder comes back to the mat.",
    drill: "Start with the cutting knee already through. Bottom tries to recover a shield or underhook. Top practices regaining the inside position before finishing.",
    checkpoint: "Choose whether to finish or reset based on the bottom player’s underhook.",
  },
  {
    id: "back-retention",
    name: "Seatbelt and hook retention",
    format: "both",
    demonstrations: {
      gi: { videoId: "AyiNmzu2cDA", credit: "ATHLAS TRAINING TEAM" },
      "no-gi": { videoId: "GCq_k6_R63w", credit: "Jiu Jitsu X Factor" },
    },
    level: "Intermediate",
    category: "Top control",
    position: "Top back control",
    cues: ["Keep your chest connected to your partner’s upper back as they turn.", "Follow their hips and replace a lost hook before changing position."],
    example: "Your partner clears a low hook and starts sliding their shoulder to the mat. You follow the turn and recover the hook before they face you.",
    drill: "Start with a seatbelt and one hook. Bottom works to face top. Top aims to recover two hooks, then reset without a submission attempt.",
    checkpoint: "Recover a lost hook from either side while keeping chest-to-back contact.",
  },
  {
    id: "half-guard-dogfight",
    name: "Half guard to dogfight sweep",
    format: "both",
    demonstrations: {
      gi: { videoId: "fwW5HupEvSA", credit: "Avant-Garde BJJ" },
      "no-gi": { videoId: "syGmXI_uY8M", credit: "BJJ Fanatics" },
    },
    level: "Intermediate",
    category: "Sweeps",
    position: "Bottom half guard",
    cues: ["Use your underhook to come up onto an elbow and then a knee.", "Read whether your partner’s weight is moving forward or away before choosing a finish."],
    example: "Top drives into you as you come up. You switch underneath their pressure and follow the reversal to top half guard.",
    drill: "Start in the kneeling dogfight position. Top alternates light forward pressure and moving away. Bottom calls the direction before attempting a sweep.",
    checkpoint: "Choose a sweep based on the direction of pressure and finish in a stable top position.",
  },
  {
    id: "de-la-riva",
    name: "De La Riva guard",
    format: "gi",
    demonstrations: {
      gi: { videoId: "Ct5yCkAxuis", credit: "JonThomasBJJ" },
    },
    level: "Intermediate",
    category: "Guard",
    position: "Open guard",
    cues: ["Use the outside hook on the lead leg with an ankle or trouser grip.", "Adjust your hip angle when the passer squares up to weaken the hook."],
    example: "Your partner steps their hooked leg back. You release the hook, square up and recover a collar-and-sleeve connection.",
    drill: "The standing partner alternates holding their stance and stepping back lightly. Bottom keeps the guard when the angle is there and switches when it disappears.",
    checkpoint: "Recognize a weakening hook early enough to recover an open guard.",
  },
  {
    id: "spider-guard",
    name: "Spider guard retention",
    format: "gi",
    demonstrations: {
      gi: { videoId: "rJ1riYc4ifo", credit: "Gracie Barra Aliso Viejo" },
    },
    level: "Intermediate",
    category: "Guard",
    position: "Open guard",
    cues: ["Use sleeve grips and a foot on a biceps line to manage distance.", "Angle your hips and replace a lost foot frame before the passer gets chest-to-chest."],
    example: "The passer strips your left foot while circling. You keep the opposite sleeve connection and replace your left foot on their hip.",
    drill: "Begin with one spider hook. The passer clears it and circles at light resistance. Bottom restores a foot frame or switches to collar-and-sleeve.",
    checkpoint: "Replace at least one useful frame when the first connection is removed.",
  },
  {
    id: "cross-sleeve-drag",
    name: "Cross-sleeve arm drag",
    format: "gi",
    demonstrations: {
      gi: { videoId: "lCNAblVsST0", credit: "TrumpetDanBJJ" },
    },
    level: "Intermediate",
    category: "Guard",
    position: "Sit-up guard to back",
    cues: ["Use a cross-sleeve grip to move an elbow across your centerline.", "Move your hips around the corner while keeping a connection to your partner."],
    example: "You sit up from closed guard with a cross-sleeve grip. Your partner posts to recover balance, giving you room to move around the exposed side.",
    drill: "Start in closed guard, take the cross-sleeve grip, and sit up. The partner alternates squaring up and posting. Follow the post or reset when they square up.",
    checkpoint: "Reach your partner’s side before they recover their elbow and face you.",
  },
  {
    id: "body-lock-pass",
    name: "Body-lock pass",
    format: "both",
    demonstrations: {
      "no-gi": { videoId: "cUCc-imWKn8", credit: "Tiger Muay Thai and MMA Training Camp, Phuket, Thailand" },
    },
    level: "Intermediate",
    category: "Passing",
    position: "Butterfly guard passing",
    cues: ["Connect around the waist once you are close enough to keep your base.", "Clear one butterfly hook at a time and settle after your hips clear."],
    example: "Your partner pulls both knees close and waits to elevate you. You widen your base and clear the nearer hook before moving higher.",
    drill: "Start with a loose body lock against butterfly guard. Bottom can recover hooks or frames. Top clears both legs without rushing the transition.",
    checkpoint: "Keep your balance through a light elevation attempt while clearing the first hook.",
  },
  {
    id: "seated-wrestle-up",
    name: "Seated guard wrestle-up",
    format: "no-gi",
    demonstrations: {
      "no-gi": { videoId: "NtVCL6fHkbU", credit: "Pica Pau Jiu Jitsu & Grappling", startSeconds: 276 },
    },
    level: "Intermediate",
    category: "Guard",
    position: "Seated guard to single leg",
    cues: ["Connect to the lead leg while it is within reach.", "Bring your feet under you and rise with your posture stacked."],
    example: "The standing passer leaves their lead leg close as they reach for your ankles. You connect to the leg and come up to a balanced single-leg position.",
    drill: "Start seated while a partner steps in and out of range. Come up when the leg is close. Stop when both partners are balanced on their feet.",
    checkpoint: "Come up only when the leg is in range and reach standing without losing your balance.",
  },
  {
    id: "shin-to-shin",
    name: "Shin-to-shin entry",
    format: "no-gi",
    demonstrations: {
      "no-gi": { videoId: "MRRKotYuRY8", credit: "Tony Casarez" },
    },
    level: "Intermediate",
    category: "Guard",
    position: "Seated guard",
    cues: ["Keep shin contact and stay connected to the standing partner’s lead leg.", "Use their weight shift to get underneath or return to seated guard."],
    example: "Your partner steps heavy on the lead leg. You stay upright until they shift off it, then follow into single-leg X guard.",
    drill: "Start with shin-to-shin contact. The standing partner shifts weight between feet. Bottom enters single-leg X on the lighter step and resets as needed.",
    checkpoint: "Enter when the leg is light and keep the partner’s ankle in reach through the transition.",
  },
  {
    id: "triangle-awareness",
    name: "Triangle recognition",
    format: "both",
    demonstrations: {
      gi: { videoId: "v-uUEuCEqWI", credit: "Pure Art BJJ Portsmouth - Brazilian Jiu-Jitsu", startSeconds: 14 },
      "no-gi": { videoId: "XvsneDpJ18Y", credit: "Knight Jiu-Jitsu", startSeconds: 20 },
    },
    level: "Intermediate",
    category: "Escapes & defense",
    position: "Submission awareness",
    cues: ["Notice the one-arm-in, one-arm-out shape as a guard player turns their hips.", "Use early recognition as the cue to pause and reset in partner practice."],
    example: "During a closed-guard round, one of your arms slips outside and your partner starts to angle. You identify the risk at the setup and reset before any squeeze.",
    drill: "Have your instructor show early triangle setups. The passer calls out the change in arm position as soon as they notice it. Reset each time.",
    checkpoint: "Recognize the setup before your posture collapses and name the guard player’s positional cue.",
  },
  {
    id: "leg-drag",
    name: "Leg-drag pass",
    format: "both",
    demonstrations: {
      gi: { videoId: "K4Wiovho0Y4", credit: "FloGrappling", startSeconds: 292 },
      "no-gi": { videoId: "MTPxvLfW_co", credit: "Brian Glick", startSeconds: 165 },
    },
    level: "Advanced",
    category: "Passing",
    position: "Open guard passing",
    cues: ["Move the near leg across your centerline and follow with your feet.", "Control the hip angle as you settle, then reassess if the knees come back inside."],
    example: "The guard player follows your outside pass with their near knee. You redirect the leg across, settle and switch passes if their hips square up again.",
    drill: "Begin in an outside passing exchange. Bottom alternates following with the near knee and squaring their hips. Top chooses the drag only while the angle is available.",
    checkpoint: "Hold the hip angle long enough to stabilize or return to a balanced passing stance.",
  },
  {
    id: "north-south-switch",
    name: "Side control to north-south",
    format: "both",
    demonstrations: {
      gi: { videoId: "S9ovKVgmZ0U", credit: "Chess Club Jiu-Jitsu", startSeconds: 490 },
      "no-gi": { videoId: "FkMAgCwic3s", credit: "REALIZE BJJ LIFE" },
    },
    level: "Advanced",
    category: "Top control",
    position: "Top control transition",
    cues: ["Read the near knee coming inside as a cue to move around the shoulders.", "Keep your weight centered as you switch sides and settle on the open side."],
    example: "Bottom recovers a knee toward your hips. You circle through north-south and stabilize on the other side before they can square up.",
    drill: "Start in side control. Bottom alternates framing against your shoulder and inserting a knee. Top chooses when to hold position and when to change sides.",
    checkpoint: "Switch sides without letting the bottom player recover a guard in the middle.",
  },
  {
    id: "technical-mount",
    name: "Technical mount to back control",
    format: "both",
    demonstrations: {
      gi: { videoId: "9bH-UvKJBf4", credit: "DS Team Jiu Jitsu School" },
      "no-gi": { videoId: "mlx3jwJ3AoU", credit: "stuartcooperfilms", startSeconds: 158 },
    },
    level: "Advanced",
    category: "Top control",
    position: "Mount transition",
    cues: ["As your partner turns to one side, adjust your base to follow their hips.", "Keep shoulder connection and decide whether to take the back or return to mount."],
    example: "Bottom turns to start an elbow escape. You follow into technical mount and stay on top when they turn flat instead of forcing a back take.",
    drill: "From mount, bottom alternates turning to the side and returning flat. Top follows the turn and picks back control only when the back stays exposed.",
    checkpoint: "Keep either mount or back control through a deliberate change of direction.",
  },
  {
    id: "lapel-guard",
    name: "Lapel guard retention",
    format: "gi",
    demonstrations: {
      gi: { videoId: "xwERZYBqP9Q", credit: "JonThomasBJJ Plus" },
    },
    level: "Advanced",
    category: "Guard",
    position: "Open guard",
    cues: ["Use the loose lapel as a connection while your feet manage distance.", "Release the grip and rebuild a conventional guard if it costs you hip mobility."],
    example: "The passer circles away from your lapel connection. You release it, square your hips and rebuild collar-and-sleeve before their knees pass yours.",
    drill: "Start with a loose lapel connection. The passer changes direction at low speed. Bottom tests whether the grip is still useful or should be released.",
    checkpoint: "Recognize when the grip limits your recovery and switch guards before being pinned.",
  },
  {
    id: "knee-cut-long-step",
    name: "Knee-cut to long-step pass",
    format: "gi",
    demonstrations: {
      gi: { videoId: "H3LrQkS0Z4Y", credit: "ALLIANCE JIU JITSU  |  KELLER by Sam Snow" },
    },
    level: "Advanced",
    category: "Passing",
    position: "Passing sequence",
    cues: ["Use gi grips to keep a connection when the bottom knee blocks your cut.", "Change the angle with the long step, then settle only after your hips clear."],
    example: "The bottom player turns a knee across your knee-cut path. You use that turn to change directions and settle past their legs.",
    drill: "Start in a knee-cut position. Bottom alternates blocking the cut early and leaving the path open. Top chooses the long step or finishes the cut accordingly.",
    checkpoint: "Change direction without sacrificing your balance or grip connection.",
  },
  {
    id: "reverse-de-la-riva",
    name: "Reverse De La Riva recovery",
    format: "gi",
    demonstrations: {
      gi: { videoId: "roz-WEPGOG0", credit: "SPECTRUM JIU JITSU", startSeconds: 533 },
    },
    level: "Advanced",
    category: "Guard",
    position: "Guard retention",
    cues: ["Use the inside hook and a fabric grip to track the passer’s lead leg.", "Create enough hip angle to free your knee and recover a foot frame."],
    example: "The passer starts a knee cut and blocks your first knee-shield recovery. You follow the lead leg with the hook and square back to open guard.",
    drill: "Start against a slow knee cut. Bottom uses the hook to stay connected and recover open guard. Top pauses when the hips get past the knee line.",
    checkpoint: "Recover a usable guard without relying on a loose grip or forcing a late rotation.",
  },
  {
    id: "k-guard-retention",
    name: "K guard transition",
    format: "no-gi",
    demonstrations: {
      "no-gi": { videoId: "3DVqHezh9hI", credit: "Jason Rau | No-Gi Jiu-Jitsu Coach", startSeconds: 42 },
    },
    level: "Advanced",
    category: "Guard",
    position: "Guard transition",
    cues: ["Pivot onto your side to follow a standing partner’s near leg.", "Keep an inside knee frame and return to open guard if the leg moves out of range."],
    example: "A passer steps close as you recover from a supine guard. You briefly connect to the leg, then square up when they step away.",
    drill: "From open guard, the passer steps into and out of range. Bottom follows with the inside knee, then resets to open guard. Keep the drill positional.",
    checkpoint: "Enter and exit the position while maintaining at least one useful frame.",
  },
  {
    id: "float-pass",
    name: "Float pass to hip control",
    format: "no-gi",
    demonstrations: {
      "no-gi": { videoId: "kvvEPoozmDs", credit: "Pica Pau Jiu Jitsu & Grappling" },
    },
    level: "Advanced",
    category: "Passing",
    position: "Dynamic guard passing",
    cues: ["Shift your weight toward your posts as the bottom player elevates.", "Follow the open hip and settle only after your knees clear the guard."],
    example: "A butterfly player tries to tip you as you advance. You use the elevation to change angles, then land balanced beside their hip.",
    drill: "Begin from kneeling butterfly guard. Bottom gives slow, predictable elevation. Top practices shifting weight and landing in stable hip control.",
    checkpoint: "Land with control on either side without dropping weight onto your partner.",
  },
  {
    id: "turtle-ride",
    name: "Turtle ride to back control",
    format: "both",
    demonstrations: {
      "no-gi": { videoId: "3TgVQ-rmS8w", credit: "Chewjitsu" },
    },
    level: "Advanced",
    category: "Top control",
    position: "Top turtle",
    cues: ["Follow the hips from the side and keep your base as your partner tries to sit through.", "Take the exposed back only when you can keep shoulder and hip connection."],
    example: "Your partner turns toward seated guard. You follow their hips, keep chest-to-back contact and recover a hook when the angle opens.",
    drill: "Start beside a turtled partner. Bottom chooses a slow sit-through or stays compact. Top responds by taking the back or resetting to top control.",
    checkpoint: "Maintain control through the sit-through without falling off or chasing a hook.",
  },
  {
    id: "leg-entanglement-awareness",
    name: "Leg entanglement awareness",
    format: "both",
    demonstrations: {
      gi: { videoId: "bqiMzgjmo_U", credit: "Chewjitsu", startSeconds: 27 },
      "no-gi": { videoId: "fkl93-NakrI", credit: "Patrick Donabedian BJJ" },
    },
    level: "Advanced",
    category: "Escapes & defense",
    position: "Submission awareness",
    cues: ["Identify which knee is trapped and where your partner’s legs block it.", "Pause and reset with your partner before either person applies pressure or rotates."],
    example: "In a transitions round, your partner traps your knee line. You call the position and reset before anyone attempts a finish or late escape.",
    drill: "Ask your instructor to show permitted positions for your class. Freeze each setup, name the trapped leg and discuss when to tap or reset.",
    checkpoint: "Identify the position and trapped knee early enough to stop safely.",
  },
  ...additionalJiuJitsuTechniques,
];

export function filterJiuJitsuTechniques({
  format, level = "All", category = "All", search = "",
}: {
  format: JiuJitsuFormat;
  level?: JiuJitsuLevel | "All";
  category?: JiuJitsuCategory | "All";
  search?: string;
}) {
  const terms = search.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return jiuJitsuTechniques.filter((technique) => {
    if (technique.format !== "both" && technique.format !== format) return false;
    if (level !== "All" && technique.level !== level) return false;
    if (category !== "All" && technique.category !== category) return false;
    const text = `${technique.name} ${technique.position} ${technique.category}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

function isFormat(value: unknown): value is JiuJitsuFormat {
  return value === "gi" || value === "no-gi";
}

export function findJiuJitsuTechnique(techniqueId: unknown, format: unknown) {
  if (!isFormat(format)) return null;
  return jiuJitsuTechniques.find((item) =>
    item.id === techniqueId && (item.format === format || item.format === "both"),
  ) ?? null;
}

// Techniques shared by both formats may have a single video; it stands in for the other format.
export function jiuJitsuDemonstration(technique: JiuJitsuTechnique, format: JiuJitsuFormat) {
  const own = technique.demonstrations[format];
  if (own) return { ...own, format };
  const other = format === "gi" ? "no-gi" : "gi";
  const shared = technique.format === "both" ? technique.demonstrations[other] : undefined;
  return shared ? { ...shared, format: other } : null;
}

export interface JiuJitsuFilters {
  format: JiuJitsuFormat;
  level: JiuJitsuLevel | "All";
  category: JiuJitsuCategory | "All";
  search: string;
}

type SearchParams = Record<string, string | string[] | undefined>;

export function parseJiuJitsuFilters(params: SearchParams): JiuJitsuFilters {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : "";
  };
  const format = one("format");
  const level = one("level");
  const category = one("area");
  return {
    format: isFormat(format) ? format : "gi",
    level: (Object.keys(jiuJitsuLevels) as JiuJitsuLevel[]).find((item) => item === level) ?? "All",
    category: jiuJitsuCategories.find((item) => item === category) ?? "All",
    search: one("q").slice(0, 80),
  };
}

export function jiuJitsuFilterQuery({ format, level, category, search }: JiuJitsuFilters) {
  const params = new URLSearchParams();
  if (format !== "gi") params.set("format", format);
  if (level !== "All") params.set("level", level);
  if (category !== "All") params.set("area", category);
  if (search) params.set("q", search);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function jiuJitsuCoachQuestion(techniqueId: unknown, format: unknown) {
  if (!isFormat(format)) return "";
  const formatName = jiuJitsuFormats[format].name;
  if (techniqueId === undefined) return `Help me choose a ${formatName} jiu-jitsu skill to work on based on my experience.`;

  const technique = findJiuJitsuTechnique(techniqueId, format);
  return technique
    ? `How should I practice ${technique.name.toLowerCase()} in ${formatName} at the ${technique.level.toLowerCase()} level?`
    : "";
}

export function jiuJitsuTechniqueBrief(techniqueId: unknown, format: unknown) {
  const technique = findJiuJitsuTechnique(techniqueId, format);
  if (!technique || !isFormat(format)) return null;
  return [
    `**${technique.name}** (${jiuJitsuFormats[format].name}, ${technique.level}, ${technique.category}; ${technique.position})`,
    ...technique.cues.map((cue) => `- Cue: ${cue}`),
    `- Rolling example: ${technique.example}`,
    `- Partner drill: ${technique.drill}`,
    `- Mastery checkpoint: ${technique.checkpoint}`,
  ].join("\n");
}
