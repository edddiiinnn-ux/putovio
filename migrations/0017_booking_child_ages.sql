-- Store child ages (years) submitted with guest booking requests.
ALTER TABLE preview_booking_requests ADD COLUMN children_ages TEXT NOT NULL DEFAULT '[]';
