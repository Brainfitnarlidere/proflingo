create policy "seviye_select_own" on public.seviye_testi_sonuclari for select using (auth.uid() = user_id);
