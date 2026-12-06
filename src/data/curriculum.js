// Missing modules during authoring produce an explicit state, never invented lessons.
const loads = await Promise.allSettled([
  import('./chapter1.js'), import('./chapter2.js'), import('./chapter3.js'),
  import('./chapter4.js'), import('./chapter5.js'),
]);

export const curriculumErrors = loads.flatMap((result, index) => {
  if (result.status !== 'fulfilled') return [{chapter: index + 1, reason: 'module-unavailable'}];
  const chapter = result.value[`chapter${index + 1}`];
  return !chapter || !Array.isArray(chapter.lessons) ? [{chapter: index + 1, reason: 'invalid-chapter'}] : [];
});

export const chapters = loads.flatMap((result, index) => {
  const chapter = result.status === 'fulfilled' ? result.value[`chapter${index + 1}`] : null;
  return chapter && Array.isArray(chapter.lessons) ? [chapter] : [];
});

export const lessons = chapters.flatMap(chapter => chapter.lessons.map(lesson => ({chapter, lesson})));
