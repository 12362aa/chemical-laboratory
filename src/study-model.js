export const pointsFor = question => Number.isFinite(Number(question.marks)) && Number(question.marks) > 0 ? Number(question.marks) : question.type === 'mcq' ? 1 : 2;

export function rubricMarksFor(question) {
  const count = question.markingPoints?.length || 0;
  if (!count) return [];
  if (question.markingWeights == null) return Array(count).fill(pointsFor(question) / count);
  const weights = question.markingWeights;
  const valid = Array.isArray(weights) && weights.length === count &&
    weights.every(value => Number.isFinite(value) && value > 0) &&
    Math.abs(weights.reduce((sum,value) => sum + value,0) - pointsFor(question)) < 1e-8;
  return valid ? [...weights] : Array(count).fill(0);
}

export function scoreStudy(questions, answers) {
  const result = {score:0,attempted:0,selfScore:0,maxMcq:0,maxWritten:0};
  for (const question of questions) {
    const answer = answers[question.id] || {};
    const marks = pointsFor(question);
    if (question.type === 'mcq') {
      result.maxMcq += marks;
      const choice = answer.choice;
      const valid = Number.isInteger(choice) && choice >= 0 && choice < (question.options?.length || 0);
      if (valid) {
        result.attempted++;
        const correct = Number.isInteger(question.answer) ? question.answer : question.options.indexOf(question.answer);
        if (choice === correct) result.score += marks;
      }
    } else {
      result.maxWritten += marks;
      const total = question.markingPoints?.length || 0;
      const selected = new Set((Array.isArray(answer.marked) ? answer.marked : []).filter(index => Number.isInteger(index) && index >= 0 && index < total));
      const weights = rubricMarksFor(question);
      for (const index of selected) result.selfScore += weights[index] || 0;
    }
  }
  return result;
}
