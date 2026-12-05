export const grounds = [
  'New evidence',
  'Procedural review',
  'Disproportionate sanction',
];

export function validateAppeal(values) {
  const errors = {};
  if (!grounds.includes(values?.ground))
    errors.ground = 'Choose a ground for review.';
  const text =
    typeof values?.statement === 'string' ? values.statement.trim() : '';
  if (text.length < 20 || text.length > 2000)
    errors.statement = 'Enter between 20 and 2,000 characters.';
  return errors;
}

export function matrix(imposed, reference) {
  return {
    difference: imposed - reference,
    ratio: reference > 0 ? imposed / reference : null,
  };
}

export function remainingSeconds(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
