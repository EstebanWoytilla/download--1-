// src/components/story-encounter-builder/EncounterSlot.tsx
import React from 'react';

// Define a type for the encounter slot data
interface EncounterSlotData {
  id: string; // Unique identifier for the slot
  title: string;
  narrativePurpose: string;
  suggestedDifficulty: string; // e.g., "Easy", "Medium", "Hard", "Deadly"
  suggestedEnvironment: string;
  monsters: { name: string; count: number; }[]; // Array of monsters added to this encounter
  // Add other potential fields like AI reasoning, etc.
}

interface EncounterSlotProps {
  slot: EncounterSlotData;
  onDetailClick: (slotId: string) => void;
  onEditClick: (slotId: string) => void;
  onDeleteClick: (slotId: string) => void;
}

const EncounterSlot: React.FC<EncounterSlotProps> = ({
  slot,
  onDetailClick,
  onEditClick,
  onDeleteClick,
}) => {
  // Helper to display monsters or a placeholder
  const renderMonstersSummary = () => {
    if (!slot.monsters || slot.monsters.length === 0) {
      return "Monsters to be defined.";
    }
    // Display a summary, e.g., "3 Goblins, 1 Orc Chief"
    return slot.monsters.map(m => `${m.count} ${m.name}`).join(', ');
  };

  return (
    <div className="border rounded-md p-4 mb-3 bg-white shadow-sm">
      <h3 className="text-lg font-semibold mb-2">{slot.title}</h3>
      <p className="text-gray-700 mb-1"><strong>Narrative Purpose:</strong> {slot.narrativePurpose}</p>
      <p className="text-gray-700 mb-1"><strong>Suggested Difficulty:</strong> {slot.suggestedDifficulty}</p>
      <p className="text-gray-700 mb-2"><strong>Suggested Environment:</strong> {slot.suggestedEnvironment}</p>

      <div className="mb-4">
        <p className="text-gray-700 mb-1"><strong>Monsters:</strong> {renderMonstersSummary()}</p>
      </div>


      <div className="flex space-x-2">
        <button
          className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
          onClick={() => onDetailClick(slot.id)}
        >
          Detail & Add Monsters
        </button>
        <button
          className="border px-3 py-1 rounded text-sm hover:bg-gray-100"
          onClick={() => onEditClick(slot.id)}
        >
          Edit Slot Details
        </button>
        <button
          className="text-red-500 px-3 py-1 rounded text-sm hover:bg-red-100"
          onClick={() => onDeleteClick(slot.id)}
        >
          Delete Slot
        </button>
      </div>
    </div>
  );
};

export default EncounterSlot;
