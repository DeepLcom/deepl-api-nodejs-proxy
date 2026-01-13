/**
 * Creates an AbortSignal that times out after the specified duration
 * Cleans up the timeout if the signal is aborted early to prevent memory leaks
 * @param {number} timeoutMs - Timeout in milliseconds
 * @returns {AbortSignal} Signal that aborts after timeout
 */
function createTimeoutSignal(timeoutMs) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  // Clean up timeout if signal is aborted by other means (e.g., request completes)
  controller.signal.addEventListener("abort", () => {
    clearTimeout(timeoutId);
  }, { once: true });

  return controller.signal;
}

module.exports = { createTimeoutSignal };
