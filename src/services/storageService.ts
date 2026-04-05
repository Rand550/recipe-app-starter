import {supabase} from '../lib/supabaseClient';

const BUCKET='recipeImages';

export async function uploadImage(file:File, userId:string):Promise<string> {
    const ext = file.name.split('.').pop();
    const fileName = `${Date.now()}.${ext}`;
    const filePath = `${userId}/${fileName}`;
    const {data, error} = await supabase.storage.from(BUCKET).upload(filePath, file);
    if (error) {
        console.error('Error uploading image:', error);
        throw error;
    }
    return data.path
}

export function getImageUrl(imagePath: string): string {
  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(imagePath);

  return data.publicUrl;
}

export async function deleteImage(imagePath: string): Promise<void> {
  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([imagePath]);

  if (error) throw error;
}

export async function replaceImage(
  oldPath: string,
  newFile: File,
  userId: string
): Promise<string> {
  await deleteImage(oldPath);
  return await uploadImage(newFile, userId);
}