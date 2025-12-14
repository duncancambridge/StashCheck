import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { MealInput } from '../components/chefmate/MealInput';
import { IconLegend } from '../components/chefmate/IconLegend';
import { IngredientList } from '../components/chefmate/IngredientList';
import { generateIngredients, saveIngredients, getIngredients, toggleIngredient, deleteIngredient, Ingredient } from '../services/chefmateApi';

export const Chefmate = () => {
  const { user, getToken, signOut } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  // Fetch saved ingredients on mount
  useEffect(() => {
      loadIngredients();
  }, []);

  const loadIngredients = async () => {
      try {
          const token = await getToken();
          console.log("Chefmate: Loading ingredients with token:", token ? "Present" : "Missing");
          if (token) {
              const data = await getIngredients(token);
              setIngredients(data);
          }
      } catch (e: any) {
          console.error("Chefmate Load Error:", e);
          if (e.message === 'Unauthorized' || e instanceof TypeError) {
             console.log("Chefmate: Unauthorized detected, signing out.");
             signOut();
          }
      }
  };

  const handleGenerate = async (mealIdea: string) => {
    setIsLoading(true);
    try {
      const token = await getToken();
      if (!token) return;

      // 1. Generate
      const plan = await generateIngredients(token, mealIdea);
      
      // 2. Save automatically
      // plan = { meal_title, ingredients: [] }
      const savedList = await saveIngredients(token, plan.meal_title, plan.ingredients);
      
      // 3. Update list (Prepend new items)
      // savedList is an array of SavedIngredients
      setIngredients(prev => [...savedList, ...prev]);
      
    } catch (error: any) {
      console.error("Error generating list:", error);
      if (error.message === 'Unauthorized' || error instanceof TypeError) {
          alert("Session expired. Please sign in again.");
          signOut();
          return;
      }
      alert("Something went wrong! Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = async (id: string, current: boolean) => {
      // Optimistic update
      setIngredients(prev => prev.map(i => i.id === id ? { ...i, isChecked: !current } : i));
      try {
          const token = await getToken();
          if (token) {
              await toggleIngredient(token, id, !current);
          }
      } catch (e) {
          console.error(e);
          // Revert on error
          setIngredients(prev => prev.map(i => i.id === id ? { ...i, isChecked: current } : i));
      }
  };

  const handleDelete = async (id: string) => {
      // Optimistic update
      const backup = [...ingredients];
      setIngredients(prev => prev.filter(i => i.id !== id));
      try {
          const token = await getToken();
          if (token) {
              await deleteIngredient(token, id);
          }
      } catch (e) {
          console.error(e);
          setIngredients(backup);
      }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center px-4 sm:px-6 font-sans">
      <div className="w-full max-w-3xl space-y-8 pb-20 pt-8">
        
        {/* Header */}
        <header className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <Link to="/" className="text-slate-400 hover:text-slate-600 transition-colors">
                    <ArrowLeft className="w-6 h-6" />
                </Link>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">ChefMate</h1>
            </div>
            <button onClick={() => signOut()} className="text-slate-400 hover:text-red-500 transition-colors">
                <LogOut className="w-5 h-5" />
            </button>
        </header>

        <div className="space-y-12">
           <section className="text-center space-y-2">
             <h2 className="text-4xl font-bold text-slate-900 tracking-tight">
               Streamline your grocery run.
             </h2>
             <p className="text-slate-500 text-lg">
               Turn any meal idea into an organized checklist in seconds.
             </p>
           </section>

           <MealInput onGenerate={handleGenerate} isLoading={isLoading} />
           
           <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-t border-slate-200" />
               <IconLegend />
               {ingredients.length > 0 ? (
                   <IngredientList 
                     ingredients={ingredients} 
                     onToggle={handleToggle}
                     onDelete={handleDelete}
                   />
               ) : (
                   <p className="text-center text-slate-400">No ingredients yet. Start by generating a list!</p>
               )}
           </div>
        </div>
      </div>
    </div>
  );
};
