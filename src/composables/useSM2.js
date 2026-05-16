export function useSM2() {
  function createLog(questionId) {
    return {
      questionId,
      reviewedAt: 0,
      nextReviewAt: 0,
      interval: 0,
      easeFactor: 2.5,
      repetitionCount: 0,
      totalCorrect: 0,
      totalWrong: 0,
      lastResult: null
    }
  }

  function update(log, isCorrect) {
    const now = Date.now()
    log.reviewedAt = now

    if (isCorrect) {
      log.totalCorrect++
      if (log.repetitionCount === 0) {
        log.interval = 1
      } else if (log.repetitionCount === 1) {
        log.interval = 3
      } else {
        log.interval = Math.round(log.interval * log.easeFactor)
      }
      log.repetitionCount++
    } else {
      log.totalWrong++
      log.repetitionCount = 0
      log.interval = 1
      log.easeFactor = Math.max(1.3, log.easeFactor - 0.2)
    }

    log.easeFactor = Math.min(3.0, Math.max(1.3, log.easeFactor))
    log.lastResult = isCorrect ? 'pass' : 'fail'
    log.nextReviewAt = now + log.interval * 24 * 60 * 60 * 1000
    return log
  }

  return { createLog, update }
}
