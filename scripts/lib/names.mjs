// Naming helpers shared by the sync script and the code generators.

/** chef-hat -> ChefHat ; 3d-box -> Icon3dBox */
export function componentName(kebab) {
  const pascal = kebab
    .split('-')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
  return /^[0-9]/.test(pascal) ? `Icon${pascal}` : pascal;
}

/** chef-hat -> chefHat (used for the raw data exports) */
export function camelName(kebab) {
  const pascal = componentName(kebab);
  return pascal[0].toLowerCase() + pascal.slice(1);
}
