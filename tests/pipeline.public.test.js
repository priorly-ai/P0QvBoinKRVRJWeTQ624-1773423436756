const VettingPipeline = require('../src/vettingPipeline');

describe('Vetting Pipeline - Public Tests', () => {
  let pipeline;

  beforeEach(() => {
    pipeline = new VettingPipeline();
  });

  test('registers a candidate and returns an ID', () => {
    const id = pipeline.registerCandidate({
      email: 'alice@example.com',
      name: 'Alice Chen',
      skills: ['React', 'Node.js'],
      rate: 80,
      maxHours: 40
    });
    expect(typeof id).toBe('number');
  });

  test('records a score and retrieves the average', () => {
    const id = pipeline.registerCandidate({
      email: 'alice@example.com',
      name: 'Alice',
      skills: ['React'],
      rate: 80,
      maxHours: 40
    });

    pipeline.recordScore(id, 'linkedin', 70);
    pipeline.recordScore(id, 'linkedin', 90);

    const lb = pipeline.getLeaderboard('linkedin');
    expect(lb.length).toBe(1);
    expect(lb[0].score).toBe(80); // Average of 70 and 90
  });

  test('advances a candidate to the next stage', () => {
    const id = pipeline.registerCandidate({
      email: 'alice@example.com',
      name: 'Alice',
      skills: ['React'],
      rate: 80,
      maxHours: 40
    });

    pipeline.recordScore(id, 'linkedin', 85);
    const stage = pipeline.advanceStage(id);
    expect(stage).toBe('technical');
  });

  test('calculates a weighted vetting score', () => {
    const id = pipeline.registerCandidate({
      email: 'alice@example.com',
      name: 'Alice',
      skills: ['React'],
      rate: 80,
      maxHours: 40
    });

    pipeline.recordScore(id, 'linkedin', 80);
    pipeline.recordScore(id, 'technical', 90);

    const score = pipeline.calculateVettingScore(id);
    expect(typeof score).toBe('number');
    expect(score).toBeGreaterThan(0);
  });
});
