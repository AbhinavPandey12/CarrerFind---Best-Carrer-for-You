/**
 * Maps a career category string to consistent, theme-aware badge classes
 * that work seamlessly in both dark and light modes.
 */
export function getCareerCategoryBadgeClass(cat?: string | null): string {
  if (!cat) return 'badge-emerging';
  if (cat.includes('Technology')) return 'badge-tech';
  if (cat.includes('Business')) return 'badge-business';
  if (cat.includes('Medicine') || cat.includes('Health')) {
    return 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
  }
  if (cat.includes('Finance') || cat.includes('Banking')) {
    return 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
  }
  if (cat.includes('Law') || cat.includes('Government')) {
    return 'bg-rose-500/15 text-rose-300 border border-rose-500/30';
  }
  if (cat.includes('Education') || cat.includes('Research')) {
    return 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30';
  }
  if (cat.includes('Engineering') || cat.includes('Environment')) {
    return 'bg-blue-500/15 text-blue-300 border border-blue-500/30';
  }
  if (cat.includes('Creative') || cat.includes('Media')) {
    return 'bg-purple-500/15 text-purple-300 border border-purple-500/30';
  }
  if (cat.includes('Aviation') || cat.includes('Maritime')) {
    return 'bg-sky-500/15 text-sky-300 border border-sky-500/30';
  }
  if (cat.includes('Hospitality') || cat.includes('Food')) {
    return 'bg-orange-500/15 text-orange-300 border border-orange-500/30';
  }
  if (cat.includes('Sports') || cat.includes('Fitness')) {
    return 'bg-teal-500/15 text-teal-300 border border-teal-500/30';
  }
  return 'badge-emerging';
}
