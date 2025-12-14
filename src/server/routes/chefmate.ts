import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { generateIngredients } from '../services/ai';

const router = Router();
const prisma = new PrismaClient();

// Generate Ingredients (Stateless)
router.post('/generate', authenticate, async (req, res) => {
  try {
    const { mealIdea } = req.body;
    if (!mealIdea) return res.status(400).json({ error: 'Meal idea is required' });
    
    const result = await generateIngredients(mealIdea);
    res.json(result);
  } catch (error) {
    console.error('Chefmate Generate Error:', error);
    res.status(500).json({ error: 'Failed to generate ingredients' });
  }
});

// Save Ingredient List
router.post('/save', authenticate, async (req, res) => {
    try {
        // Expecting { mealName: string, ingredients: [{ item, category, quantity }] }
        const { mealName, ingredients } = req.body;
        const userId = req.user!.id; // Authenticated user

        if (!ingredients || !Array.isArray(ingredients)) {
             return res.status(400).json({ error: 'Ingredients array required' });
        }

        // Use transaction to save all
        const saved = await prisma.$transaction(
            ingredients.map((ing: any) => 
                prisma.savedIngredient.create({
                    data: {
                        userId,
                        mealName,
                        item: ing.item,
                        category: ing.category,
                        quantity: ing.quantity,
                        isChecked: false
                    }
                })
            )
        );

        res.json(saved);
    } catch (error) {
        console.error('Chefmate Save Error:', error);
        res.status(500).json({ error: 'Failed to save ingredients' });
    }
});

// Get Saved Ingredients
router.get('/ingredients', authenticate, async (req, res) => {
    try {
        const userId = req.user!.id;
        const ingredients = await prisma.savedIngredient.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(ingredients);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch ingredients' });
    }
});

// Toggle Checked
router.patch('/ingredients/:id', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const { isChecked } = req.body;
        const userId = req.user!.id;

        const updated = await prisma.savedIngredient.updateMany({
            where: { id, userId }, // Ensure ownership
            data: { isChecked }
        });

        if (updated.count === 0) return res.status(404).json({ error: 'Not found' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Update failed' });
    }
});

// Delete Ingredient
router.delete('/ingredients/:id', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user!.id;
        
        const deleted = await prisma.savedIngredient.deleteMany({
            where: { id, userId }
        });
        
        if (deleted.count === 0) return res.status(404).json({ error: 'Not found' });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Delete failed' });
    }
});

export default router;
