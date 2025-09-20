'use client';

import { Badge } from '@/components/ui/badge';
import { formatCategory, getCategoryColor } from '@/lib/categoryUtils';
import { sanitizeForDisplay } from '@/lib/security';

interface EquipmentCardProps {
  equipment: {
    id: string;
    name: string;
    category: string;
    location: string;
    status: string;
    model?: string;
    serialNumber?: string;
  };
}

export function EquipmentCard({ equipment }: EquipmentCardProps) {
  const formattedCategory = formatCategory(equipment.category);
  const categoryColor = getCategoryColor(equipment.category);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900">{sanitizeForDisplay(equipment.name)}</h3>
        <Badge className={`${categoryColor} border-0`}>
          {formattedCategory}
        </Badge>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex justify-between">
          <span>Location:</span>
          <span className="font-medium">{sanitizeForDisplay(equipment.location)}</span>
        </div>
        
        <div className="flex justify-between">
          <span>Status:</span>
          <span className={`font-medium ${
            equipment.status === 'Active' ? 'text-green-600' : 
            equipment.status === 'In Maintenance' ? 'text-yellow-600' : 
            'text-red-600'
          }`}>
            {sanitizeForDisplay(equipment.status)}
          </span>
        </div>
        
        {equipment.model && (
          <div className="flex justify-between">
            <span>Model:</span>
            <span className="font-medium">{sanitizeForDisplay(equipment.model)}</span>
          </div>
        )}
        
        {equipment.serialNumber && (
          <div className="flex justify-between">
            <span>Serial:</span>
            <span className="font-medium">{sanitizeForDisplay(equipment.serialNumber)}</span>
          </div>
        )}
      </div>
    </div>
  );
}