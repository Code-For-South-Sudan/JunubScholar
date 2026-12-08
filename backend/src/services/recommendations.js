import { Scholarship, User } from '../models/index.js';
import { publicScholarship } from './scholarships.js';

const normal = (value) => String(value || '').trim().toLowerCase();
const isFullFunding = (record) => /full|fully funded|tuition.*stipend/i.test(`${record.fundingType || ''} ${record.fundingDetails || ''}`);

export async function getRecommendations(userId, take = 12) {
  const user = await User.findById(userId).select('profile');
  const records = await Scholarship.find({ status: 'PUBLISHED', $or: [{ deadline: null }, { deadline: { $gte: new Date() } }] })
    .sort({ deadline: 1, publishedAt: -1 }).limit(100);
  const profile = user?.profile;
  if (!profile) return records.slice(0, take).map((record) => ({ ...publicScholarship(record), matchReasons: [] }));

  const recommendations = [];
  for (const record of records) {
    const allowed = record.eligibleNationalities.map(normal).filter(Boolean);
    if (profile.nationality && allowed.length && !allowed.some((value) => value.includes(normal(profile.nationality)) || normal(profile.nationality).includes(value)) && !allowed.some((value) => /all nationalit|international|any nationality/.test(value))) continue;
    if (profile.educationLevel && record.studyLevel && normal(profile.educationLevel) !== normal(record.studyLevel)) continue;
    const reasons = [];
    if (profile.nationality && (!allowed.length || allowed.some((value) => value.includes(normal(profile.nationality)))) ) reasons.push('Matches your nationality preferences');
    if (profile.preferredDestinations.some((value) => normal(record.destination).includes(normal(value)))) reasons.push('Matches a preferred destination');
    if (profile.fieldsOfInterest.some((value) => record.fieldsOfStudy.some((field) => normal(field).includes(normal(value)) || normal(value).includes(normal(field))))) reasons.push('Supports one of your selected fields');
    if (profile.fundingPreferences.some((value) => normal(record.fundingType).includes(normal(value)) || normal(record.fundingDetails).includes(normal(value)))) reasons.push('Matches a funding preference');
    if (isFullFunding(record) && !reasons.includes('Matches a funding preference')) reasons.push('Offers full funding');
    if (record.deadline && record.deadline.getTime() - Date.now() < 30 * 24 * 60 * 60 * 1000) reasons.push('Deadline is approaching');
    recommendations.push({ record, reasons, rank: reasons.length });
  }
  return recommendations.sort((a, b) => b.rank - a.rank || (a.record.deadline?.getTime() || Infinity) - (b.record.deadline?.getTime() || Infinity)).slice(0, take).map(({ record, reasons }) => ({ ...publicScholarship(record), matchReasons: reasons }));
}
