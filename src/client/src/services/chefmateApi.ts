// src/client/src/services/chefmateApi.ts
const API_URL = import.meta.env.VITE_API_URL || '/api/v1/chefmate';

export interface Ingredient {
  id?: string;
  mealName?: string;
  item: string;
  category: string;
  quantity: string;
  isChecked: boolean;
}

export const generateIngredients = async (token: string, mealIdea: string) => {
  const response = await fetch(`${API_URL}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Auth-Token': token
    },
    body: JSON.stringify({ mealIdea })
  });
  if (response.status === 401) throw new Error('Unauthorized');
  if (!response.ok) throw new Error('Failed to generate');
  return response.json();
};

export const saveIngredients = async (token: string, mealName: string, ingredients: any[]) => {
  const response = await fetch(`${API_URL}/save`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
          'X-Auth-Token': token
      },
      body: JSON.stringify({ mealName, ingredients })
  });
  if (response.status === 401) throw new Error('Unauthorized');
  if (!response.ok) throw new Error('Failed to save');
  return response.json();
};

export const getIngredients = async (token: string) => {
    const response = await fetch(`${API_URL}/ingredients`, {
        headers: { 'X-Auth-Token': token }
    });
    if (response.status === 401) throw new Error('Unauthorized');
    if (!response.ok) throw new Error('Failed to fetch');
    return response.json();
};

export const toggleIngredient = async (token: string, id: string, isChecked: boolean) => {
    const response = await fetch(`${API_URL}/ingredients/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'X-Auth-Token': token
        },
        body: JSON.stringify({ isChecked })
    });
    if (!response.ok) throw new Error('Failed to update');
    return response.json();
};

export const deleteIngredient = async (token: string, id: string) => {
    const response = await fetch(`${API_URL}/ingredients/${id}`, {
        method: 'DELETE',
        headers: { 'X-Auth-Token': token }
    });
    if (!response.ok) throw new Error('Failed to delete');
    return response.json();
};
