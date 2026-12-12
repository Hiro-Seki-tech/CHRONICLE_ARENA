/* CHRONICLE ARENA — shared shield motion: guard
 * Pure reusable rules + optional state setup. No side effects at load time.
 * This module does NOT replace the current HTML guard/parry/bash engine until
 * its methods are explicitly wired in. Existing sounds, hit reactions, SP,
 * particles and collision handling must remain owned by the HTML meanwhile.
 */
(function (root) {
  'use strict';
  const registry = root.CHRONICLE_MOTIONS = root.CHRONICLE_MOTIONS || {};
  // Matches the existing shield-related defaults in the current ARENA HTML.
  const defaults = Object.freeze({
    bashDuration: 15,
    bashActiveStart: 2,
    bashActiveEnd: 8,
    parryExposedFrames: 24,
    parryKnockback: 4.5,
    guardFacingThreshold: -0.42,
    parryFacingThreshold: -0.25,
    bashInitialPush: 2.4
  });
  function resolveParameters(override) {
    const p = {...defaults};
    for (const key of Object.keys(defaults)) {
      if (override && typeof override[key] === 'number' && Number.isFinite(override[key])) {
        p[key] = override[key];
      }
    }
    return p;
  }
  function facingDot(actor, incomingDir) {
    return actor.dir.dx * incomingDir.dx + actor.dir.dy * incomingDir.dy;
  }
  function canGuard(actor, incomingDir, parameters) {
    const p = resolveParameters(parameters);
    if (actor.isAttacking || actor.isSpinning || actor.spinRecoveryTimer > 0 ||
        actor.isBashing || actor.parryExposedTimer > 0 || actor.isPikeStance ||
        actor.isSpCharging || actor.soulArtsStartupTimer > 0 ||
        actor.soulArtsRecoveryTimer > 0) return false;
    return facingDot(actor, incomingDir) < p.guardFacingThreshold;
  }
  function canBash(actor) {
    return !(actor.isDashing || actor.isBashing ||
      actor.soulArtsStartupTimer > 0 || actor.soulArtsRecoveryTimer > 0);
  }
  function beginBash(actor, parameters) {
    if (!canBash(actor)) return false;
    const p = resolveParameters(parameters);
    actor.dashMoveLockTimer = 0;
    actor.isSpCharging = false;
    actor.spChargeFrame = 0;
    if (actor.isPikeStance) {
      actor.isPikeStance = false;
      actor.chargeCounter = 0;
      actor.hasPlayedChargeSound = false;
    }
    actor.bashDuration = p.bashDuration;
    actor.isBashing = true;
    actor.bashTimer = p.bashDuration;
    actor.bashBodyContactDone = false;
    actor.knockback.x = actor.dir.dx * p.bashInitialPush;
    actor.knockback.y = actor.dir.dy * p.bashInitialPush;
    return true;
  }
  function isParryWindowActive(actor, parameters) {
    if (!actor.isBashing) return false;
    const p = resolveParameters(parameters);
    const elapsed = actor.bashDuration - actor.bashTimer + 1;
    return elapsed >= p.bashActiveStart && elapsed <= p.bashActiveEnd;
  }
  function canParry(actor, incomingDir, attacker, parameters) {
    const p = resolveParameters(parameters);
    return Boolean(attacker) && isParryWindowActive(actor, parameters) &&
      facingDot(actor, incomingDir) < p.parryFacingThreshold;
  }
  function guardPose(actor) {
    return {active: !actor.isBashing, facingAngle: actor.dir.angle};
  }
  function bashPose(actor, parameters) {
    const p = resolveParameters(parameters);
    const duration = Math.max(1, actor.bashDuration || p.bashDuration);
    const progress = Math.max(0, Math.min(1, 1 - actor.bashTimer / duration));
    return {active: Boolean(actor.isBashing), progress,
      parryActive: isParryWindowActive(actor, parameters),
      facingAngle: actor.dir.angle};
  }
  registry.guard = Object.freeze({
    id: 'guard', name: '盾・ガード／パリィ／バッシュ', defaults,
    resolveParameters, facingDot, canGuard, canBash, beginBash,
    isParryWindowActive, canParry, guardPose, bashPose
  });
})(window);
