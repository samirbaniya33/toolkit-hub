const toRadians = Math.PI / 180;
const toDegrees = 180 / Math.PI;

export function readDeviceOrientation({ alpha, beta, gamma }) {
  if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return null;

  const pitch = beta * toRadians;
  const roll = gamma * toRadians;
  // The gravity direction is independent of the heading and still supports a full flip.
  const gravity = [-Math.cos(pitch) * Math.sin(roll), Math.sin(pitch), Math.cos(pitch) * Math.cos(roll)];
  if (!Number.isFinite(alpha)) return { gravity, rotation: null };

  const halfYaw = alpha * toRadians / 2;
  const sx = Math.sin(pitch / 2);
  const cx = Math.cos(pitch / 2);
  const sy = Math.sin(roll / 2);
  const cy = Math.cos(roll / 2);
  const sz = Math.sin(halfYaw);
  const cz = Math.cos(halfYaw);

  // DeviceOrientation describes intrinsic Z-X-Y Euler rotations.
  const rotation = [
    cz * sx * cy - sz * cx * sy,
    cz * cx * sy + sz * sx * cy,
    sz * cx * cy + cz * sx * sy,
    cz * cx * cy - sz * sx * sy,
  ];
  return { gravity, rotation };
}

function dot(first, second) {
  return first.reduce((sum, value, index) => sum + value * second[index], 0);
}

export function angleFromReference(reference, current) {
  if (reference.rotation && current.rotation) {
    const cosine = Math.min(1, Math.abs(dot(reference.rotation, current.rotation)));
    return { degrees: 2 * Math.acos(cosine) * toDegrees, type: 'rotation' };
  }

  const cosine = Math.max(-1, Math.min(1, dot(reference.gravity, current.gravity)));
  return { degrees: Math.acos(cosine) * toDegrees, type: 'tilt' };
}
