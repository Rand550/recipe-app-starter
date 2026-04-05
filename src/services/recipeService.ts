import { supabase } from "../lib/supabaseClient";
import type { NewRecipe, Recipe, RecipeFormData } from "../types/recipe";
import { uploadImage, deleteImage, replaceImage } from "./storageService";

export async function createRecipe(
  formData: RecipeFormData,
  userId: string,
  imageFile?: File
): Promise<Recipe> {
  let image_path: string | undefined;

  if (imageFile) {
    console.log("Uploading image...");
    image_path = await uploadImage(imageFile, userId);
    console.log("Image uploaded, path:", image_path);
  }

  const recipeData = { ...formData, user_id: userId, image_path };
  console.log("Inserting recipe into database:", recipeData);

  const { data, error } = await supabase
    .from('recipes')
    .insert([recipeData])
    .select()
    .single();

  if (error) {
    console.error("Supabase insert error:", error);
    throw error;
  }
  console.log("Recipe inserted successfully:", data);
  return data;
}

// Get all recipes for the public dashboard
export async function getAllRecipes() {
  return await supabase
    .from("recipes")
    .select("*")
    .order("created_at", { ascending: false });
}

export async function updateRecipe(recipeId: number, updatedRecipe: Partial<NewRecipe>, newImageFile?: File, oldImagePath?: string, userId?: string): Promise<{ data: Recipe | null; error: any }> {
  let image_path: string | undefined;

  if (newImageFile) {
    if (!userId) {
      throw new Error("User ID is required to upload or replace an image.");
    }

    if (oldImagePath) {
      image_path = await replaceImage(oldImagePath, newImageFile, userId);
    } else {
      image_path = await uploadImage(newImageFile, userId);
    }
  }

  return await supabase
    .from("recipes")
    .update({ ...updatedRecipe, image_path })
    .eq("id", recipeId);
}

export async function deleteRecipe(recipeId: number, imagePath?: string): Promise<{ data: any; error: any }> {
  if (imagePath) {
    await deleteImage(imagePath);
  }

  return await supabase
    .from("recipes")
    .delete()
    .eq("id", recipeId);
}