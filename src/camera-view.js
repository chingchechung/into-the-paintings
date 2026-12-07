export const CAMERA_MODE = Object.freeze({
  PAINTING_VIEW: 'PAINTING_VIEW',
  TRANSITIONING: 'TRANSITIONING',
  WALKING_VIEW: 'WALKING_VIEW',
});

export function createCameraView(camera, painting, walking) {
  let mode;
  let progress;
  let elapsed;

  function setFov(fov) {
    if (camera.fov === fov) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }

  function reset(paintingView = true) {
    mode = paintingView ? CAMERA_MODE.PAINTING_VIEW : CAMERA_MODE.WALKING_VIEW;
    progress = paintingView ? 0 : 1;
    elapsed = 0;
    setFov(paintingView ? painting.fov : walking.fov);
  }

  function update(seconds, moving, reducedMotion) {
    if (mode === CAMERA_MODE.PAINTING_VIEW) {
      if (!moving) return;
      if (reducedMotion) reset(false);
      else mode = CAMERA_MODE.TRANSITIONING;
      // This frame's elapsed time precedes the first movement command.
      return;
    }
    if (mode !== CAMERA_MODE.TRANSITIONING) return;

    elapsed += seconds;
    if (reducedMotion || elapsed >= walking.transitionSeconds) {
      reset(false);
      return;
    }
    progress = elapsed / walking.transitionSeconds;
    const eased = progress * progress * (3 - 2 * progress);
    setFov(painting.fov + (walking.fov - painting.fov) * eased);
  }

  reset();
  return { reset, update, state: () => ({ cameraMode: mode, cameraProgress: progress }) };
}
