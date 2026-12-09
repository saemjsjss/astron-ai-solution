-- The owner adds staff and switches leavers off (spec: leavers switched off at once, history kept).
create policy staff_owner_insert on staff for insert to authenticated with check (agency_id = app_agency() and app_role() = 'owner');
create policy staff_owner_update on staff for update to authenticated
  using (agency_id = app_agency() and app_role() = 'owner') with check (agency_id = app_agency() and app_role() = 'owner');
