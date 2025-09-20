export const validateRequired = (fields, data) => {
  const missing = fields.filter(field => !data[field]);
  if (missing.length > 0) {
    return { isValid: false, error: `Required fields missing: ${missing.join(', ')}` };
  }
  return { isValid: true };
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateRole = (role) => {
  const validRoles = ['manager', 'worker'];
  return validRoles.includes(role);
};

export const validateEquipmentCategory = (category) => {
  const validCategories = ['hvac', 'electrical', 'mechanical', 'plumbing', 'safety'];
  return validCategories.includes(category);
};