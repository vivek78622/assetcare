// Equipment categories
export const EQUIPMENT_CATEGORIES = [
  'HVAC',
  'Electrical', 
  'Mechanical',
  'Plumbing',
  'Safety',
  'Other'
];

// Format category for display (handles both old lowercase and new proper case)
export const formatCategory = (category: string): string => {
  if (!category) return 'General';
  
  // If it's already in proper case, return as is
  if (EQUIPMENT_CATEGORIES.includes(category)) {
    return category;
  }
  
  // Handle old lowercase categories
  const categoryMap: Record<string, string> = {
    'hvac': 'HVAC',
    'electrical': 'Electrical',
    'mechanical': 'Mechanical', 
    'plumbing': 'Plumbing',
    'safety': 'Safety',
    'other': 'Other'
  };
  
  return categoryMap[category.toLowerCase()] || 'General';
};

// Get category color for UI
export const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    'HVAC': 'bg-blue-100 text-blue-800',
    'Electrical': 'bg-yellow-100 text-yellow-800',
    'Mechanical': 'bg-green-100 text-green-800',
    'Plumbing': 'bg-cyan-100 text-cyan-800',
    'Safety': 'bg-red-100 text-red-800',
    'Other': 'bg-gray-100 text-gray-800',
    'General': 'bg-gray-100 text-gray-800'
  };
  
  const formattedCategory = formatCategory(category);
  return colors[formattedCategory] || colors['General'];
};