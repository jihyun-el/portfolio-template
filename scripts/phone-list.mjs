// A phone comes with its project list down and folds it by itself, so the reader sees where the list went. A detail, and a
// reader who asked for less motion, start with it folded.
export function listAtArrival({ phone = false, calm = false, key = "" }) {
  return phone && !calm && !key.endsWith("/details") ? "show" : "fold";
}
// The icons by the way to the skills: of the skills that carry one, those the project on screen was built with, in the
// project's own order, three at most.
export function screenIcons(stack, skills) {
  return stack.map((name) => skills.find((skill) => skill.name === name)).filter((skill) => skill?.icon).slice(0, 3);
}
