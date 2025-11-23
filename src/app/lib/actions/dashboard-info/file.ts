// app/actions/file.ts
export async function uploadFile(formData: FormData) {
  // formData must include a File under 'file'
  const res = await fetch("/api/files/upload", {
    method: "POST",
    body: formData,
  });
  return res.json();
}

export async function deleteFileByNameAction(id: string, filePath?: string) {
  // call API endpoint to delete file and DB row
  const res = await fetch("/api/products/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, filePath }),
  });
  return res.json();
}

export async function deleteFileByPublicUrl(publicUrl: string) {
  const res = await fetch("/api/files/delete-by-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicUrl }),
  });
  return res.json();
}