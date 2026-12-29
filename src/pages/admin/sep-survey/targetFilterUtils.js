const hasValue = (value) => value !== '' && value != null;

/** How many filters are set (age counts once, each list field counts once). */
export const countActiveTargetFilters = (filters) => {
  if (!filters || typeof filters !== 'object') return 0;
  let count = 0;
  if (hasValue(filters.ageMin) || hasValue(filters.ageMax)) count += 1;
  Object.entries(filters).forEach(([key, value]) => {
    if (key === 'ageMin' || key === 'ageMax') return;
    if (Array.isArray(value) && value.length > 0) count += 1;
  });
  return count;
};

/** Plain-English lines for the summary card. */
export const describeTargetFilters = (filters, fields = []) => {
  if (!filters || typeof filters !== 'object') return [];
  const lines = [];
  if (hasValue(filters.ageMin) || hasValue(filters.ageMax)) {
    const min = hasValue(filters.ageMin) ? filters.ageMin : null;
    const max = hasValue(filters.ageMax) ? filters.ageMax : null;
    if (min != null && max != null) lines.push(`Age ${min}–${max}`);
    else if (min != null) lines.push(`Age ${min}+`);
    else lines.push(`Age up to ${max}`);
  }
  fields.forEach((field) => {
    const values = filters[field.key];
    if (Array.isArray(values) && values.length > 0) {
      lines.push(`${field.label}: ${values.join(', ')}`);
    }
  });
  if (Array.isArray(filters.addresses) && filters.addresses.length > 0) {
    lines.push(
      `Address: ${filters.addresses
        .map((a) => (a.wardNumber ? `${a.municipality} ward ${a.wardNumber}` : a.municipality))
        .join(', ')}`
    );
  }
  return lines;
};
