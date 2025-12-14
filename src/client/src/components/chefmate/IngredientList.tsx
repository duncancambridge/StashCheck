import React from 'react';
import { Beef, Carrot, Milk, Wheat, ShoppingBasket, Check, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { Ingredient } from '../../services/chefmateApi';

export type Category = 'meat' | 'produce' | 'dairy' | 'bakery' | 'pantry' | string;

interface IngredientListProps {
  ingredients: Ingredient[];
  onToggle: (id: string, current: boolean) => void;
  onDelete: (id: string) => void;
}

const CategoryIcon = ({ category }: { category: Category }) => {
  const c = category.toLowerCase();
  if (c.includes('meat')) return <Beef className="w-5 h-5 text-red-500" />;
  if (c.includes('produce') || c.includes('vegetable')) return <Carrot className="w-5 h-5 text-green-500" />;
  if (c.includes('dairy')) return <Milk className="w-5 h-5 text-blue-500" />;
  if (c.includes('bakery')) return <Wheat className="w-5 h-5 text-yellow-600" />;
  return <ShoppingBasket className="w-5 h-5 text-slate-500" />;
};

export const IngredientList: React.FC<IngredientListProps> = ({ ingredients, onToggle, onDelete }) => {
  
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {ingredients.map((ing) => (
          <div
            key={ing.id}
            className={clsx(
              "flex items-center gap-4 p-4 border-b border-slate-50 last:border-0 transition-all hover:bg-slate-50 group",
              ing.isChecked && "bg-slate-50/50"
            )}
          >
            <div 
              onClick={() => ing.id && onToggle(ing.id, ing.isChecked)}
              className={clsx("p-2 rounded-lg bg-white shadow-sm border border-slate-100 cursor-pointer", ing.isChecked && "opacity-50")}
            >
              <CategoryIcon category={ing.category} />
            </div>
            
            <div className="flex-1 cursor-pointer" onClick={() => ing.id && onToggle(ing.id, ing.isChecked)}>
              <p className={clsx(
                "font-medium text-lg transition-all",
                ing.isChecked ? "text-slate-400 line-through" : "text-slate-700"
              )}>
                {ing.item}
              </p>
              <p className={clsx("text-sm", ing.isChecked ? "text-slate-300" : "text-slate-500")}>
                {ing.quantity} {ing.mealName && <span className="text-xs text-gray-400">({ing.mealName})</span>}
              </p>
            </div>

            <div 
                onClick={() => ing.id && onToggle(ing.id, ing.isChecked)}
                className={clsx(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer",
                  ing.isChecked ? "bg-emerald-500 border-emerald-500" : "border-slate-300 group-hover:border-emerald-400"
                )}
            >
              {ing.isChecked && <Check className="w-4 h-4 text-white" />}
            </div>

            <button 
                onClick={(e) => { e.stopPropagation(); ing.id && onDelete(ing.id); }}
                className="ml-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Delete"
            >
                <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
