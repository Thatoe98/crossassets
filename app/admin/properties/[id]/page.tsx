import { createClient } from "@/lib/supabase/server"
import PropertyForm from "@/components/PropertyForm"
import { notFound } from "next/navigation"

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data, error } = await supabase.from("properties_flat").select("*").eq("id", id).single()
  if (error || !data) notFound()
  return <PropertyForm mode="edit" initialData={data} />
}
