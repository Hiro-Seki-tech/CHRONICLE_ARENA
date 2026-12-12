/* CHRONICLE ARENA — shared motion: zangeki
 * Step4-A: standalone reusable motion definitions. No automatic replacement of the HTML engine.
 * Based on v0.13.15 exp Step3. Engine integration is a separate, testable step.
 */
(function (root) {
  'use strict';
  const registry = root.CHRONICLE_MOTIONS = root.CHRONICLE_MOTIONS || {};
  const defaults = Object.freeze({
    slashDuration: 10,
    slashReach: 40,
    slashArcDeg: 190,
    slashDamage: 20,
    chargeFramesRequired: 80,
    spinDuration: 30,
    spinRecoveryFrames: 24,
    spinRadius: 80,
    chargedDamageMultiplier: 2,
    rearDamageMultiplier: 1.5
  });
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const normalizeAngle = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
  const center = body => ({x: body.x + body.w / 2, y: body.y + body.h / 2});
  function resolveParameters(override) {
    const result = {...defaults};
    for (const key of Object.keys(defaults)) {
      if (override && typeof override[key] === 'number' && Number.isFinite(override[key])) {
        result[key] = override[key];
      }
    }
    return result;
  }
  function canSlash(actor) {
    return !(actor.isAttacking || actor.isSpinning || actor.spinRecoveryTimer > 0 ||
      actor.soulArtsStartupTimer > 0 || actor.soulArtsRecoveryTimer > 0 ||
      actor.isDashing || actor.isBashing || actor.parryExposedTimer > 0);
  }
  function beginSlash(actor, parameters) {
    if (!canSlash(actor)) return false;
    const p = resolveParameters(parameters);
    actor.isSpCharging = false;
    actor.spChargeFrame = 0;
    actor.dashMoveLockTimer = 0;
    actor.attackDuration = p.slashDuration;
    actor.isAttacking = true;
    actor.attackTimer = p.slashDuration;
    actor.hasHitOpponentThisSwing = false;
    return true;
  }
  function beginSpin(actor, parameters) {
    const p = resolveParameters(parameters);
    actor.spinDuration = p.spinDuration;
    actor.isSpinning = true;
    actor.spinTimer = p.spinDuration;
    actor.hasHitOpponentThisSpin = false;
    actor.isPikeStance = false;
    actor.chargeCounter = 0;
    actor.hasPlayedChargeSound = false;
  }
  function isInSlashArc(actor, target, targetRadius, parameters) {
    const p = resolveParameters(parameters);
    const from = center(actor);
    const dx = target.x - from.x, dy = target.y - from.y;
    if (Math.hypot(dx, dy) > p.slashReach + (targetRadius ?? 12)) return false;
    return Math.abs(normalizeAngle(Math.atan2(dy, dx) - actor.dir.angle)) <=
      (p.slashArcDeg / 2) * Math.PI / 180;
  }
  function isInSpinRadius(actor, target, parameters, extraRadius = 0) {
    const p = resolveParameters(parameters);
    const from = center(actor);
    return Math.hypot(target.x - from.x, target.y - from.y) < p.spinRadius + extraRadius;
  }
  function slashPose(actor, parameters) {
    const p = resolveParameters(parameters);
    const duration = Math.max(1, actor.attackDuration || p.slashDuration);
    const progress = clamp(1 - actor.attackTimer / duration, 0, 1);
    const halfArc = (p.slashArcDeg / 2) * Math.PI / 180;
    const startAngle = actor.dir.angle - halfArc;
    const currentAngle = startAngle + 2 * halfArc * Math.pow(progress, 0.78);
    return {
      progress, currentAngle,
      trailStart: Math.max(startAngle, currentAngle - halfArc * 1.15),
      outerRadius: p.slashReach / 1.26,
      innerRadius: (p.slashReach / 1.26) * 0.48,
      weaponVisibleOnBody: false
    };
  }
  function spinPose(actor, parameters) {
    const p = resolveParameters(parameters);
    return {
      currentAngle: (actor.spinTimer / Math.max(1, actor.spinDuration || p.spinDuration)) * Math.PI * 4,
      outerRadius: p.spinRadius / 1.26,
      weaponVisibleOnBody: false
    };
  }
  registry.zangeki = Object.freeze({
    id: 'zangeki', name: '斬撃', defaults,
    resolveParameters, canSlash, beginSlash, beginSpin,
    isInSlashArc, isInSpinRadius, slashPose, spinPose
  });
})(window);
