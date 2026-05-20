-- Run after creating bucket "meal-images" (public) in Supabase Dashboard

-- Allow authenticated users to upload to their own folder
create policy "Users upload own meal images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'meal-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users update own meal images"
on storage.objects for update
to authenticated
using (
  bucket_id = 'meal-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Public read meal images"
on storage.objects for select
to public
using (bucket_id = 'meal-images');
