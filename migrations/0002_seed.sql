-- Launch defaults. Staff change these in the dashboard afterwards.
INSERT INTO services (id, name_sq, name_en, summary_sq, summary_en, minutes, price_eur, sort) VALUES
  ('assessment', 'Vlerësim fillestar', 'Initial assessment', 'Bisedë, ekzaminim fizik dhe plan i qartë trajtimi.', 'A conversation, an examination and a clear treatment plan.', 45, 25, 1),
  ('manual', 'Terapi manuale', 'Manual therapy', 'Teknika me duar për dhimbje dhe lëvizshmëri.', 'Hands-on techniques for pain and mobility.', 45, 30, 2),
  ('sports', 'Rehabilitim sportiv', 'Sports rehabilitation', 'Rikthim i sigurt në aktivitet pas lëndimeve.', 'A safe return to activity after injury.', 60, 35, 3),
  ('post-op', 'Rehabilitim pas operacionit', 'Post-operative rehabilitation', 'Program i strukturuar pas ndërhyrjeve ortopedike.', 'A structured programme after orthopaedic surgery.', 60, 35, 4),
  ('back-neck', 'Terapi për shpinë dhe qafë', 'Back and neck therapy', 'Terapi manuale, ushtrime dhe këshilla për qëndrimin.', 'Manual therapy, exercise and posture advice.', 45, 30, 5),
  ('massage', 'Masazh terapeutik', 'Therapeutic massage', 'Masazh i synuar për tensionin muskulor.', 'Targeted massage for muscle tension.', 30, 20, 6);

INSERT INTO hours (weekday, open, from_time, to_time) VALUES
  (1, 1, '09:00', '19:00'), (2, 1, '09:00', '19:00'), (3, 1, '09:00', '19:00'),
  (4, 1, '09:00', '19:00'), (5, 1, '09:00', '19:00'), (6, 1, '09:00', '14:00'),
  (7, 0, '09:00', '14:00');
