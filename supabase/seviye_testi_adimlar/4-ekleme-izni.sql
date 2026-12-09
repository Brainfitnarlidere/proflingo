create policy "seviye_insert_own" on public.seviye_testi_sonuclari for insert with check (auth.uid() = user_id);
