/**
 * VettingPipeline - Nextdev's engineer screening system
 *
 * Screens candidates through three stages: LinkedIn Analysis → Technical Screen → AI Interview.
 * Implement all methods below according to the README specifications.
 */
class VettingPipeline {
  constructor(options = {}) {
    this.candidates = [];
    this.scores = {};
    this.commitments = {};
    this.nextId = 0;
    this.passingScore = options.passingScore || 60;
  }

  /**
   * Register a candidate for vetting.
   * Takes { email, name, skills, rate, maxHours }.
   * Returns a candidate ID.
   * If a candidate with the same email already exists, update their profile and return the existing ID.
   *
   * @param {Object} candidate - Candidate profile
   * @returns {number} candidateId
   */
  registerCandidate(candidate) {
    throw new Error('Not implemented: registerCandidate');
  }

  /**
   * Record a score (0-100) for a candidate at a given stage.
   * Stages: 'linkedin', 'technical', 'interview'.
   * Multiple scores per stage are allowed and averaged.
   *
   * @param {number} candidateId - The candidate's ID
   * @param {string} stage - The vetting stage
   * @param {number} score - Score between 0 and 100
   * @returns {Object} { candidateId, stage, score, recorded: true }
   */
  recordScore(candidateId, stage, score) {
    throw new Error('Not implemented: recordScore');
  }

  /**
   * Advance a candidate to the next vetting stage if they meet the passing threshold.
   * Stages: linkedin → technical → interview → vetted.
   * Throws if score is too low.
   *
   * @param {number} candidateId - The candidate's ID
   * @returns {string} The new stage name
   */
  advanceStage(candidateId) {
    throw new Error('Not implemented: advanceStage');
  }

  /**
   * Calculate a weighted vetting score across all completed stages.
   * Weights: linkedin=0.2, technical=0.5, interview=0.3.
   * Averages multiple scores per stage.
   * If a stage has no scores, redistribute its weight proportionally.
   * Return score rounded to 2 decimal places. Return 0 if no scores exist.
   *
   * @param {number} candidateId - The candidate's ID
   * @returns {number} Weighted score
   */
  calculateVettingScore(candidateId) {
    throw new Error('Not implemented: calculateVettingScore');
  }

  /**
   * Check if a vetted candidate matches a role.
   * Requires: (a) candidate is 'vetted', (b) >= 70% skill coverage,
   * (c) rate <= budget (skip if 'negotiable'), (d) available hours >= role hours.
   *
   * @param {number} candidateId - The candidate's ID
   * @param {Object} role - { requiredSkills, budget, hoursNeeded }
   * @returns {Object} { matched, score, details }
   */
  matchToRole(candidateId, role) {
    throw new Error('Not implemented: matchToRole');
  }

  /**
   * Return candidates ranked by average score for a stage, descending.
   * Exclude candidates below the passing threshold.
   *
   * @param {string} stage - The vetting stage
   * @returns {Array} [{ id, name, score }]
   */
  getLeaderboard(stage) {
    throw new Error('Not implemented: getLeaderboard');
  }

  /**
   * Record hours committed to a project. Provided and working — do not modify.
   *
   * @param {number} candidateId - The candidate's ID
   * @param {string} projectId - The project identifier
   * @param {number} hours - Hours to commit
   */
  commitMatch(candidateId, projectId, hours) {
    if (!this.commitments[candidateId]) this.commitments[candidateId] = [];
    this.commitments[candidateId].push({ projectId, hours });
  }
}

module.exports = VettingPipeline;
