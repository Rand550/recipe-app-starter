import { useEffect, useState } from "react";
import type { NewRecipe, Recipe } from "../types/recipe";
import { createRecipe, getAllRecipes, updateRecipe, deleteRecipe } from "../services/recipeService";

// Custom hook for loading and managing all recipes
export function useRecipes() {
  // Stores all recipes
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Loads all recipes
  async function loadRecipes() {
    setLoading(true);
    setError("");

    const { data, error } = await getAllRecipes();

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setRecipes(data as Recipe[] ?? []);
    setLoading(false);
  }

  // Reload recipes on mount
  useEffect(() => {
    loadRecipes();
  }, []);

  // Adds a new recipe
  async function addRecipe(recipe: NewRecipe, userId: string, imageFile?: File) {
    clearMessages();
    try {
      const formData = {
        title: recipe.title,
        description: recipe.description,
        prep_time: recipe.prep_time,
        category_id: recipe.category_id.toString(),
      };
      console.log("addRecipe called with:", { formData, userId, hasImageFile: !!imageFile });
      const result = await createRecipe(formData, userId, imageFile);
      console.log("Recipe created successfully:", result);
      setSuccessMessage("Recipe added successfully.");
      await loadRecipes();
      return true;
    } catch (error: any) {
      console.error("Error adding recipe:", error);
      setError(error.message || "Failed to add recipe");
      return false;
    }
  }

  // Updates an existing recipe
  async function editRecipe(recipeId: number, updatedData: Partial<NewRecipe>, newImageFile?: File, oldImagePath?: string, userId?: string) {
    clearMessages();
    const { error } = await updateRecipe(recipeId, updatedData, newImageFile, oldImagePath, userId);

    if (error) {
      setError(error.message);
      return false;
    }

    setSuccessMessage("Recipe updated successfully.");
    await loadRecipes();
    return true;
  }

  // Deletes a recipe
  async function removeRecipe(recipeId: number, imagePath?: string) {
    clearMessages();
    const { error } = await deleteRecipe(recipeId, imagePath);

    if (error) {
      setError(error.message);
      return false;
    }

    setSuccessMessage("Recipe deleted successfully.");
    await loadRecipes();
    return true;
  }

  // Helper to clear messages
  function clearMessages() {
    setError("");
    setSuccessMessage("");
  }

  return {
    recipes,
    loading,
    error,
    successMessage,
    addRecipe,
    editRecipe,
    removeRecipe,
    refreshRecipes: loadRecipes,
    clearMessages,
  };
}

