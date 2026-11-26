import * as THREE from "three";
import { material, smoothstep } from "./shared";
import { createFighter, type Fighter } from "./fighter";

// x, height, z, tilt, crouch, strike, kick, pivot (0 = feet, 1 = hips)
type Pose = [number, number, number, number, number, number, number, number];
// The easing belongs to the arrival: fast strikes, held anticipation, soft
// recovery. "flow" keys join into one continuous curve, so a body in flight
// keeps its momentum instead of pausing at every key.
type Frame = [number, Pose, ("linear" | "flow")?];
export const encounterDuration = 6.2;
const ground = 0.34;
/** Height of a fighter's centre of mass; a thrown body turns about it. */
const hips = 0.4;
const at = (
  x: number,
  y = 0,
  tilt = 0,
  crouch = 0,
  strike = 0,
  kick = 0,
  z = 1.05,
  pivot = 0,
): Pose => [x, y, z, tilt, crouch, strike, kick, pivot];
/** A body in the air: x and y move its hips, and it rotates about them. */
const airborne = (x: number, y: number, tilt: number, z: number) =>
  at(x, y, tilt, 0, 0, 0, z, 1);

const sampled = at(0);
function slope(frames: Frame[], a: number, b: number, i: number) {
  return (frames[b][1][i] - frames[a][1][i]) / (frames[b][0] - frames[a][0]);
}
/** Velocity of one channel as it leaves (out) or reaches (in) key k. */
function tangent(frames: Frame[], k: number, i: number, out: boolean) {
  const neighbour = out ? frames[k] : frames[k + 1];
  const ease = neighbour?.[2];
  if (ease === "flow" && frames[k - 1] && frames[k + 1])
    return slope(frames, k - 1, k + 1, i);
  if (ease === "linear")
    return out ? slope(frames, k - 1, k, i) : slope(frames, k, k + 1, i);
  // Leaving a held key starts from rest; reaching an impact keeps momentum.
  return out ? 0 : slope(frames, k - 1, k, i);
}
function sample(frames: Frame[], time: number): Pose {
  const next = frames.findIndex(([t]) => t > time);
  const held = next < 0 ? frames.at(-1)![1] : next === 0 ? frames[0][1] : null;
  if (held) {
    for (let i = 0; i < sampled.length; i++) sampled[i] = held[i];
    return sampled;
  }
  const [a, from] = frames[next - 1],
    [b, to, easing] = frames[next];
  const span = b - a,
    u = (time - a) / span;
  for (let i = 0; i < sampled.length; i++) {
    if (easing !== "flow") {
      const p = easing === "linear" ? u : smoothstep(0, 1, u);
      sampled[i] = THREE.MathUtils.lerp(from[i], to[i], p);
      continue;
    }
    // Cubic Hermite: continuous velocity through the flight.
    const u2 = u * u,
      u3 = u2 * u;
    sampled[i] =
      (2 * u3 - 3 * u2 + 1) * from[i] +
      (u3 - 2 * u2 + u) * span * tangent(frames, next - 1, i, true) +
      (3 * u2 - 2 * u3) * to[i] +
      (u3 - u2) * span * tangent(frames, next, i, false);
  }
  return sampled;
}
function place(actor: Fighter, p: Pose, facing: number, stride: number) {
  // Rotate about a point between the feet and the hips, so a planted lean
  // keeps its feet while a thrown body turns about its centre of mass.
  const lift = p[7] * hips,
    tilt = p[3];
  actor.group.position.set(
    p[0] + lift * Math.sin(tilt),
    ground + p[1] + lift * (1 - Math.cos(tilt)),
    p[2],
  );
  actor.group.rotation.set(0, 0, tilt);
  actor.pose(facing, p[4], p[5], p[6], stride);
}

export function createEncounter(root: THREE.Group, player: Fighter) {
  const challenger = createFighter(0x557f91, "challenger");
  root.add(challenger.group);
  challenger.group.visible = false;
  const dust = new THREE.Group();
  root.add(dust);
  const dustMat = material(0xe6d9b3);
  const puffGeometry = new THREE.IcosahedronGeometry(0.055, 0);
  const puffs = Array.from({ length: 6 }, () => {
    const puff = new THREE.Mesh(puffGeometry, dustMat);
    dust.add(puff);
    return puff;
  });
  const impact = new THREE.Group();
  root.add(impact);
  const rayGeometry = new THREE.BoxGeometry(0.025, 0.15, 0.025),
    rayMat = material(0xf5de9b);
  for (let i = 0; i < 5; i++) {
    const ray = new THREE.Mesh(rayGeometry, rayMat);
    const angle = (i * Math.PI * 2) / 5;
    ray.position.set(Math.cos(angle) * 0.19, Math.sin(angle) * 0.19, 0);
    ray.rotation.z = angle - Math.PI / 2;
    impact.add(ray);
  }
  let previous = 0,
    kind = -1,
    red: Frame[] = [],
    blue: Frame[] = [],
    impacts: number[] = [];
  let returnX = 0,
    returnZ = 0;
  return (action: number, elapsed: number, reduced: boolean) => {
    dust.visible = impact.visible = false;
    challenger.group.visible =
      action > 0 && (elapsed < encounterDuration || reduced);
    if (!challenger.group.visible) return;
    // The world has just placed the player on its path for this frame.
    const homeX = player.group.position.x,
      homeZ = player.group.position.z;
    if (action !== previous) {
      previous = action;
      // Pick randomly from the other moves, so a second press always brings a new beat.
      kind =
        kind < 0
          ? Math.floor(Math.random() * 3)
          : (kind + 1 + Math.floor(Math.random() * 2)) % 3;
      returnX = homeX;
      returnZ = homeZ;
      red = [
        [0, at(returnX, 0, 0, 0, 0, 0, returnZ)],
        [1.1, at(-0.72)],
        [1.45, at(-0.78, 0, 0.12, 0.5)],
      ];
      blue = [
        [0, at(1.65, 0, 0, 0, 0, 0, -1.1)],
        [1.1, at(0.72)],
        [1.45, at(0.72, 0, -0.06, 0.15)],
      ];
      if (kind === 0) {
        // A springing bean bump, recoil, then a reply that the player ducks.
        red.push(
          [1.72, at(-0.86, 0, 0.18, 0.6)],
          [1.94, at(0.07, 0.02, -0.4, 0.05, 1), "linear"],
          [2.03, at(0.07, 0.02, -0.4, 0.05, 1)],
          [2.35, at(-0.6, 0, 0, 0.1)],
          [2.72, at(-0.72, 0, 0.3, 1)],
          [3.04, at(-0.92, 0, 0.18, 0.75)],
          [3.5, at(-0.76)],
          [4.3, at(-0.76)],
        );
        blue.push(
          [1.94, at(0.62, 0, 0, 0.15)],
          [2.15, at(1.05, 0.06, -0.48, 0, 0), "linear"],
          [2.43, at(0.76, 0, -0.12, 0.6)],
          [2.82, at(0.12, 0, 0.2, 0.05, 1), "linear"],
          [3.02, at(0.12, 0, 0.15, 0.15, 0.6)],
          [3.5, at(0.72)],
          [4.3, at(0.72)],
        );
        impacts = [1.96];
      } else if (kind === 1) {
        // A low wind-up, a clean airborne kick, then separate landings and recovery.
        red.push(
          [1.68, at(-0.92, 0, 0.25, 0.85)],
          [1.98, at(-0.52, 0.72, 0.35, 0, 0.2, 0.4), "linear"],
          [2.15, at(0.2, 0.6, 0.85, 0, 0, 0.8), "linear"],
          [2.26, at(0.62, 0.28, 1.05, 0, 0, 1), "linear"],
          [2.32, at(0.64, 0.26, 1.05, 0, 0, 1)],
          [2.68, at(0.3, 0.08, 0.25, 0, 0, 0.4), "linear"],
          [2.8, at(0.2, 0, 0.08, 0.95)],
          [3.25, at(-0.36)],
          [4.3, at(-0.55)],
        );
        blue.push(
          [2.26, at(0.67, 0, -0.1, 0.3)],
          [2.48, at(1.28, 0.18, -0.85), "linear"],
          [2.76, at(1.55, 0.04, -1.25), "linear"],
          [3.05, at(1.55, 0.04, -1.25)],
          [3.38, at(1.4, 0, -0.55, 0.8)],
          [3.8, at(1.05)],
          [4.3, at(0.85)],
        );
        impacts = [2.26, 2.78];
      } else {
        // The attacker commits. The defender steps in, loads their hips, then
        // drives up and bows forward, carrying the attacker over in one arc.
        red.push(
          [1.8, at(-0.67, 0, 0, 0.1)],
          [2.08, at(-0.34, 0, 0.2, 0.9, 0.5)],
          [2.14, at(-0.34, 0, 0.24, 0.92, 0.5)],
          [2.42, at(-0.36, 0, 0.6, 0.35, 0.8)],
          [2.66, at(-0.42, 0, 0.66, 0.55, 0.3)],
          [3.15, at(-0.25, 0, 0, 0.1)],
          // Stays to watch the get-up rather than strolling off and back.
          [4.3, at(-0.3)],
        );
        // Caught mid-lunge, the turn moves to the hips without moving the body.
        // The grip keeps the two bodies touching, not overlapping.
        const caught = 0.32,
          grip = -0.15;
        blue.push(
          [1.7, at(0.85, 0, -0.18, 0.6)],
          [2.08, at(grip, 0, caught, 0, 0.7, 0, 0.81), "linear"],
          [
            2.14,
            airborne(
              grip - hips * Math.sin(caught),
              -hips * (1 - Math.cos(caught)),
              caught,
              0.81,
            ),
          ],
          // Lifted slowly, then whipped down: rotation and fall both accelerate.
          // It crosses the defender's shoulder and lands in front, in view.
          [2.3, airborne(-0.44, 0.36, 1.05, 0.84), "flow"],
          [2.44, airborne(-0.7, 0.6, 2.15, 1.06), "flow"],
          [2.56, airborne(-1.02, 0.28, 3.4, 1.3), "flow"],
          [2.66, airborne(-1.18, -0.25, 4.66, 1.36), "flow"],
          // A small rebound sells the weight of the landing.
          [2.76, airborne(-1.2, -0.2, 4.7, 1.36)],
          [2.92, airborne(-1.21, -0.26, Math.PI * 1.5, 1.36)],
          // At rest, hand the turn back to the feet for the get-up hinge.
          [3.15, at(-1.21 - hips, 0.14, Math.PI * 1.5, 0, 0, 0, 1.36)],
          [3.65, at(-1.5, 0, 5.9, 0.8, 0, 0, 1.2)],
          [4.05, at(-1.25, 0, Math.PI * 2)],
          [4.3, at(-1.2, 0, Math.PI * 2)],
        );
        impacts = [2.66];
      }
      red.push(
        [5, at(returnX, 0, 0, 0, 0, 0, returnZ)],
        [encounterDuration, at(returnX, 0, 0, 0, 0, 0, returnZ)],
      );
      // The thrown challenger leaves through the arch behind its landing, so
      // it never walks back through the player wherever the path holds them.
      const [exitX, exitZ, endTilt] =
        kind === 2 ? [-2, -0.45, Math.PI * 2] : [1.5, -0.9, 0];
      blue.push(
        [5.6, at(exitX, 0, endTilt, 0, 0, 0, exitZ)],
        [encounterDuration, at(exitX, 0, endTilt, 0, 0, 0, exitZ - 0.2)],
      );
    }
    const t = reduced ? 1.4 : elapsed;
    const walking = t < 1.1 || t > 4.3;
    const stride = walking && !reduced ? Math.sin(t * 18) * 0.6 : 0;
    // Walk out from, and back to, where the path holds the player now, so
    // scrolling during an encounter cannot leave a jump at the hand-back.
    const away = 1 - smoothstep(0, 1.1, t) + smoothstep(4.3, 5, t);
    const pose = sample(red, t);
    pose[0] += (homeX - returnX) * away;
    pose[2] += (homeZ - returnZ) * away;
    place(player, pose, 1, stride);
    place(challenger, sample(blue, t), -1, -stride);
    const entrance = smoothstep(0, 0.35, t) * (1 - smoothstep(5.6, 6.2, t));
    challenger.group.scale.setScalar(Math.max(0.001, entrance));
    const { position, rotation } = challenger.group;
    // Effects gather under the challenger's centre of mass, upright or not.
    const centreX = position.x - hips * Math.sin(rotation.z),
      centreY = position.y + hips * Math.cos(rotation.z);
    for (const hit of impacts) {
      const age = t - hit;
      if (age < 0 || age > 0.44) continue;
      const p = age / 0.44;
      dust.visible = true;
      dust.position.set(centreX, ground, position.z);
      puffs.forEach((puff, i) => {
        const angle = (i * Math.PI) / 3;
        puff.position.set(
          Math.cos(angle) * (0.12 + p * 0.35),
          Math.sin(p * Math.PI) * 0.14,
          Math.sin(angle) * (0.12 + p * 0.35),
        );
        puff.scale.setScalar(1 - p);
      });
      if (age < 0.12) {
        impact.visible = true;
        impact.position.set(
          centreX,
          Math.max(ground + 0.3, centreY + 0.05),
          position.z,
        );
        impact.scale.setScalar(1 + age * 2);
      }
    }
  };
}
