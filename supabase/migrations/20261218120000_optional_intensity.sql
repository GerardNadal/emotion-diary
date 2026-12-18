-- Intensity is no longer asked for; new entries store null, older entries keep their value.
alter table journal_private.entries alter column intensity drop not null;
