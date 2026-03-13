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
    // see if we already have this person
    let match = this.candidates.find(item => item.email === candidate.email);

    if (match) {
      // update their info, keep the existing id
      match.name = candidate.name;
      match.skills = candidate.skills;
      match.rate = candidate.rate;
      match.maxHours = candidate.maxHours;
      return match.id;
    }

    // new user
    let newId = this.nextId++;
    this.candidates.push({
      id: newId,
      ...candidate,
      stage: 'linkedin' // starting point
    });

    return newId;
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
    let cand = this.candidates.find(x => x.id === candidateId);
    if (!cand) throw new Error("Candidate not found");

    let validStages = ['linkedin', 'technical', 'interview'];
    if (!validStages.includes(stage)) throw new Error("Invalid stage");
    if (typeof score !== 'number' || score < 0 || score > 100) {
      throw new Error("Invalid score");
    }

    // init scores map if needed
    if (!this.scores[candidateId]) {
      this.scores[candidateId] = {};
    }
    if (!this.scores[candidateId][stage]) {
      this.scores[candidateId][stage] = [];
    }

    this.scores[candidateId][stage].push(score);

    return { candidateId, stage, score, recorded: true };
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
    let person = this.candidates.find(x => x.id === candidateId);
    if (!person) throw new Error("Candidate not found");

    let curr = person.stage;
    if (curr === 'vetted') throw new Error("Candidate already vetted");

    let s = this.scores[candidateId] && this.scores[candidateId][curr];
    if (!s || s.length === 0) {
      throw new Error("No scores yet for this stage");
    }

    let sum = 0;
    for (let i = 0; i < s.length; i++) {
      sum += s[i];
    }
    let average = sum / s.length;

    if (average < this.passingScore) {
      throw new Error("Not passing");
    }

    // move to the next stage
    if (curr === 'linkedin') person.stage = 'technical';
    else if (curr === 'technical') person.stage = 'interview';
    else if (curr === 'interview') person.stage = 'vetted';

    return person.stage;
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
    let candScores = this.scores[candidateId];
    if (!candScores) return 0;

    let weights = { linkedin: 0.2, technical: 0.5, interview: 0.3 };
    let activeWeight = 0;
    let computedAvgs = {};

    for (let stg in weights) {
      let scoresList = candScores[stg];
      if (scoresList && scoresList.length > 0) {
        activeWeight += weights[stg];

        let total = scoresList.reduce((acc, val) => acc + val, 0);
        computedAvgs[stg] = total / scoresList.length;
      }
    }

    if (activeWeight === 0) return 0;

    let result = 0;
    for (let stg in computedAvgs) {
      let adjWeight = weights[stg] / activeWeight;
      result += computedAvgs[stg] * adjWeight;
    }

    return parseFloat(result.toFixed(2));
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
    let user = this.candidates.find(u => u.id === candidateId);
    if (!user) return { matched: false, score: 0, details: {} };

    let isVetted = user.stage === 'vetted';

    // figure out skills match
    let required = role.requiredSkills || [];
    let overlap = 0;
    required.forEach(skill => {
      if (user.skills && user.skills.includes(skill)) {
        overlap++;
      }
    });

    let skillCov = required.length === 0 ? 1 : overlap / required.length;

    let fitsBudget = user.rate === 'negotiable' || user.rate <= role.budget;

    // calculate availability
    let comms = this.commitments[candidateId] || [];
    let takenHrs = 0;
    for (let c of comms) takenHrs += c.hours;

    let freeHrs = (user.maxHours || 0) - takenHrs;
    let enoughTime = freeHrs >= role.hoursNeeded;

    let isMatch = isVetted && (skillCov >= 0.7) && fitsBudget && enoughTime;
    let finalScore = this.calculateVettingScore(candidateId);

    return {
      matched: isMatch,
      score: finalScore,
      details: {
        isVetted,
        skillCoverage: skillCov,
        budgetOk: fitsBudget,
        availableHours: freeHrs,
        hoursOk: enoughTime
      }
    };
  }

  /**
   * Return candidates ranked by average score for a stage, descending.
   * Exclude candidates below the passing threshold.
   *
   * @param {string} stage - The vetting stage
   * @returns {Array} [{ id, name, score }]
   */
  getLeaderboard(stage) {
    let board = [];

    for (let person of this.candidates) {
      let myScores = this.scores[person.id] ? this.scores[person.id][stage] : null;

      if (myScores && myScores.length > 0) {
        let sum = 0;
        myScores.forEach(s => { sum += s; });
        let avg = sum / myScores.length;

        if (avg >= this.passingScore) {
          board.push({ id: person.id, name: person.name, score: avg });
        }
      }
    }

    // sort highest to lowest
    board.sort((first, second) => second.score - first.score);
    return board;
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
