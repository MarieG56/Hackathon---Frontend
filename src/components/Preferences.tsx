"use client";

import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import Navbar from "./Navbar";
import { savePreferences, getPreferences, ClausePreference } from "@/utils/preferences";
import { useRouter } from "next/navigation";

const defaultClauses: ClausePreference[] = [
  { id: "personal_data", label: "Collecte et utilisation des données personnelles", checked: false, order: 0 },
  { id: "third_party", label: "Revente ou partage avec des tiers", checked: false, order: 1 },
  { id: "abusive", label: "Clauses potentiellement abusives", checked: false, order: 2 },
  { id: "retention", label: "Durée de conservation des données", checked: false, order: 3 },
  { id: "recourse", label: "Droits de recours et de rétractation", checked: false, order: 4 },
];

export default function Preferences() {
  const router = useRouter();
  const [clauses, setClauses] = useState<ClausePreference[]>([]);
  const [allChecked, setAllChecked] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Load preferences from storage
  useEffect(() => {
    const loadPreferences = async () => {
      const savedPreferences = await getPreferences();
      if (savedPreferences) {
        // Sort: checked first, then unchecked
        const sorted = [
          ...savedPreferences.filter(c => c.checked).sort((a, b) => a.order - b.order),
          ...savedPreferences.filter(c => !c.checked).sort((a, b) => a.order - b.order),
        ].map((clause, index) => ({ ...clause, order: index }));
        
        setClauses(sorted);
        setAllChecked(savedPreferences.every(c => c.checked));
      } else {
        setClauses(defaultClauses);
      }
      setIsMounted(true);
    };
    loadPreferences();
  }, []);

  // Handle "Toutes les clauses" checkbox
  const handleAllChecked = (checked: boolean) => {
    setAllChecked(checked);
    const updatedClauses = clauses.map(clause => ({ ...clause, checked }));
    setClauses(updatedClauses);
  };

  // Handle individual clause checkbox
  const handleClauseCheck = (id: string, checked: boolean) => {
    const updatedClauses = clauses.map(clause => 
      clause.id === id ? { ...clause, checked } : clause
    );
    
    // Sort: checked items first, then unchecked
    const sortedClauses = [
      ...updatedClauses.filter(c => c.checked).sort((a, b) => a.order - b.order),
      ...updatedClauses.filter(c => !c.checked).sort((a, b) => a.order - b.order),
    ].map((clause, index) => ({ ...clause, order: index }));
    
    setClauses(sortedClauses);
    
    // If all are checked individually, check the "All" box. If one is unchecked, uncheck the "All" box.
    const areAllChecked = sortedClauses.every(c => c.checked);
    setAllChecked(areAllChecked);
  };

  // Handle Drag and Drop reordering
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(clauses);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update the order property based on new positions
    const reorderedWithOrder = items.map((item, index) => ({
      ...item,
      order: index
    }));

    setClauses(reorderedWithOrder);
  };

  const handleSave = async () => {
    try {
      await savePreferences(clauses);
      setShowConfirmation(true);
    } catch (error) {
      console.error("Failed to save preferences:", error);
      alert("Erreur lors de la sauvegarde des préférences.");
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
          
          <h1 className="text-2xl sm:text-3xl font-semibold text-center mb-10 text-white tracking-tight">
            Gérer mes préférences
          </h1>

          {/* Confirmation Message */}
          {showConfirmation && (
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center gap-3 animate-fade-in">
              <svg className="w-5 h-5 text-green-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
              <p className="text-sm font-medium text-green-300">
                Préférences enregistrées avec succès !
              </p>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-lg font-medium text-zinc-300 mb-6">Je souhaite afficher :</h2>

            {/* "Toutes les clauses" Checkbox */}
            <div className="flex items-center gap-4 mb-6 p-4 bg-zinc-800/30 rounded-xl border border-zinc-700/50">
              <input 
                type="checkbox" 
                id="all-clauses"
                checked={allChecked}
                onChange={(e) => handleAllChecked(e.target.checked)}
                className="w-5 h-5 rounded border-zinc-600 bg-zinc-950 text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-zinc-900 transition-colors cursor-pointer accent-white"
              />
              <label htmlFor="all-clauses" className="text-base font-medium text-white cursor-pointer select-none">
                Toutes les clauses
              </label>
            </div>

            {/* Draggable List of Clauses */}
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="clauses-list">
                {(provided) => (
                  <ul 
                    {...provided.droppableProps} 
                    ref={provided.innerRef}
                    className="space-y-3"
                  >
                    {clauses.map((clause, index) => (
                      <Draggable key={clause.id} draggableId={clause.id} index={index}>
                        {(provided, snapshot) => (
                          <li
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            style={{
                              ...provided.draggableProps.style,
                              left: snapshot.isDragging ? 'auto' : undefined,
                              top: snapshot.isDragging ? 'auto' : undefined,
                            }}
                            className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                              snapshot.isDragging 
                                ? "bg-zinc-800 border-zinc-600 shadow-2xl" 
                                : "bg-zinc-950/50 border-zinc-800/80 hover:border-zinc-700"
                            }`}
                          >
                            {/* Drag Handle */}
                            <div 
                              {...provided.dragHandleProps}
                              className="text-zinc-500 hover:text-white cursor-grab active:cursor-grabbing p-1 flex-shrink-0"
                              aria-label="Réorganiser"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8h16M4 16h16"></path>
                              </svg>
                            </div>

                            {/* Checkbox */}
                            <input 
                              type="checkbox" 
                              id={clause.id}
                              checked={clause.checked}
                              onChange={(e) => handleClauseCheck(clause.id, e.target.checked)}
                              className="w-5 h-5 rounded border-zinc-600 bg-zinc-950 text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-zinc-900 transition-colors cursor-pointer accent-white flex-shrink-0"
                            />
                            
                            {/* Label */}
                            <label htmlFor={clause.id} className="text-sm sm:text-base text-zinc-300 cursor-pointer select-none flex-1">
                              {clause.label}
                            </label>
                          </li>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </ul>
                )}
              </Droppable>
            </DragDropContext>
          </div>

          <p className="text-sm text-zinc-400 italic text-center mb-10">
            Cliquer et glisser pour modifier l'ordre de priorité des clauses affichées
          </p>

          <div className="flex justify-center">
            <button 
              onClick={handleSave}
              className="w-full sm:w-auto px-12 py-3.5 bg-white text-zinc-950 font-semibold rounded-xl hover:bg-zinc-200 focus:outline-none focus:ring-4 focus:ring-zinc-500 focus:ring-offset-2 focus:ring-offset-zinc-900 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-white/5"
            >
              Valider
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}
