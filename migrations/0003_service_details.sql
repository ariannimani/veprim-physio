-- Everything about a service now lives in the database, so staff edit it in
-- the dashboard: a longer description, a photo (uploaded to R2), its
-- description for screen readers, the card colour, and whether the home page
-- shows it. The launch services keep the photos and texts the site had.

ALTER TABLE services ADD COLUMN description_sq TEXT NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN description_en TEXT NOT NULL DEFAULT '';
-- A file under /photos/ or an upload under /api/photos/; NULL = no photo.
ALTER TABLE services ADD COLUMN photo TEXT;
ALTER TABLE services ADD COLUMN photo_alt_sq TEXT NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN photo_alt_en TEXT NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN tone TEXT NOT NULL DEFAULT 'sand' CHECK (tone IN ('sand', 'teal'));
ALTER TABLE services ADD COLUMN featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1));

UPDATE services SET description_sq = 'Bisedë, ekzaminim fizik dhe plan i qartë trajtimi. Pika e duhur e nisjes për çdo pacient të ri.', description_en = 'A conversation, a physical examination and a clear treatment plan. The right starting point for every new patient.', photo = '/photos/assess.jpg', photo_alt_sq = 'Biseda e parë me pacientin', photo_alt_en = 'First conversation with a patient', tone = 'sand', featured = 1 WHERE id = 'assessment';
UPDATE services SET description_sq = 'Teknika me duar për nyjet dhe indet e buta, për të lehtësuar dhimbjen dhe për të rikthyer lëvizshmërinë.', description_en = 'Hands-on techniques for joints and soft tissue, to ease pain and restore mobility.', photo = '/photos/manual.jpg', photo_alt_sq = 'Terapi manuale në shpatull', photo_alt_en = 'Manual therapy on a shoulder', tone = 'teal', featured = 1 WHERE id = 'manual';
UPDATE services SET description_sq = 'Rikthim i sigurt në stërvitje pas lëndimeve, me ushtrime të synuara dhe ngarkesë graduale.', description_en = 'A safe return to training after injury, with targeted exercise and gradual loading.', photo = '/photos/band.jpg', photo_alt_sq = 'Ushtrim me shirit elastik', photo_alt_en = 'Resistance band exercise', tone = 'sand', featured = 1 WHERE id = 'sports';
UPDATE services SET description_sq = 'Program i strukturuar pas ndërhyrjeve ortopedike, në koordinim me udhëzimet e kirurgut tuaj.', description_en = 'A structured programme after orthopaedic surgery, aligned with your surgeon’s guidance.', photo = '/photos/knee.jpg', photo_alt_sq = 'Ushtrim i gjurit me asistencë', photo_alt_en = 'Assisted knee exercise', tone = 'teal', featured = 0 WHERE id = 'post-op';
UPDATE services SET description_sq = 'Trajtim për dhimbje të shpinës dhe qafës, me terapi manuale, ushtrime dhe këshilla për qëndrimin.', description_en = 'Treatment for back and neck pain, combining manual therapy, exercise and posture advice.', photo = '/photos/neck.jpg', photo_alt_sq = 'Trajtim i qafës', photo_alt_en = 'Neck treatment', tone = 'sand', featured = 1 WHERE id = 'back-neck';
UPDATE services SET description_sq = 'Masazh i synuar për tensionin muskulor dhe rikuperimin pas aktivitetit.', description_en = 'Targeted massage for muscle tension and recovery after activity.', photo = '/photos/massage.jpg', photo_alt_sq = 'Masazh terapeutik i shpinës', photo_alt_en = 'Therapeutic back massage', tone = 'teal', featured = 0 WHERE id = 'massage';
