TRUNCATE TABLE managers, users, addresses, product_types, units, products, producers, batches, photos, reservation_lines, reservations, stocks CASCADE;

-- Insertion of address
INSERT INTO addresses(address_id, country, municipality, number, po_box, postal_code, street)
VALUES (1, 'France', 'Paris', 5, 'B', '75002', 'Rue de la Paix');
-- Reset the address_id sequence to avoid conflicts when Hibernate inserts new addresses
SELECT setval('addresses_address_id_seq', 1, true);

-- Insertion of users
INSERT INTO users(user_id, email, first_name, gender, last_name, password, phone, role, address)
VALUES (1, 'customer@example.com', 'Customer', 'F', 'Test',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '+33 6 12 345 678',
        'CUSTOMER', 1),
       (2, 'manager@example.com', 'Manager', 'M', 'Test',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '+32 4 000 00 00',
        'MANAGER', 1),
       (3, 'sophie.martin@delices.be', 'Sophie', 'F', 'Martin',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '065/789.654', 'PRODUCER',
        1),
       (4, 'julie.gerard@fromages.be', 'Julie', 'F', 'Gérard',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '084/678.321', 'PRODUCER',
        1),
       (5, 'thomas.robert@legumes.be', 'Thomas', 'M', 'Robert',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '071/890.345', 'PRODUCER',
        1),
       (6, 'manager1@example.com', 'Manager', 'M', 'One',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '065/123.456', 'MANAGER',
        1),
       (7, 'manager2@example.com', 'Manager', 'M', 'Two',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '065/123.457', 'MANAGER', 1),
        (8, 'roger.maerckx@example.com', 'Roger', 'M', 'Maerckx',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '065/123.457', 'PRODUCER', 1),
       (9, 'john.doe@example.com', 'John', 'M', 'Doe',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '065/123.457', 'PRODUCER', 1),
       (10, 'manu.dubois@example.com', 'Manu', 'M', 'Dubois',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '065/123.457', 'MANAGER', 1),
       (11, 'suzanne.droity@example.com', 'Suzanne', 'F', 'Droity',
        '$2a$12$4h6vxUc.mP8jyF1tLdIvmOTU.xIh4a8o..597aj/1Rf4VfCX6gRIu', '065/123.457', 'CUSTOMER', 1);

-- Reset the user_id sequence to match the max inserted user_id
SELECT setval('users_user_id_seq', COALESCE((SELECT MAX(user_id) FROM users), 1), true);

-- Insertion of managers
INSERT INTO managers(user_id, created_by)
VALUES (2, NULL),
       (10, NULL);

-- Insertion of producers
INSERT INTO producers (user_id, company_name)
VALUES (3, 'Les Délices de Sophie'),
       (4, 'Les Fromages de Julie'),
       (5, 'Légumes & Cie'),
       (8, 'Les Tomates Voyageurs');

-- Insertion of managers
INSERT INTO managers (user_id, created_by)
VALUES (6, 2),
       (7, 2);

-- Insertion of product_types
INSERT INTO product_types(product_type_id, label)
VALUES (1, 'Légume'),
       (2, 'Fruit'),
       (3, 'Boulangerie'),
       (4, 'Viande'),
       (5, 'Produit laitier'),
       (6, 'Boisson'),
       (7, 'Autre');
SELECT setval('product_types_product_type_id_seq',
              COALESCE((SELECT MAX(product_type_id) FROM product_types), 1),
              true);

-- Insertion of units
INSERT INTO units(unit_id, label, symbol)
VALUES (1, 'Kilogramme', 'kg'),
       (2, 'Pièce', 'pièce'),
       (3, 'Tonne', 't');
SELECT setval('units_unit_id_seq', COALESCE((SELECT MAX(unit_id) FROM units), 1),
              true);

-- Insertion of photos
INSERT INTO photos (photo_id, path, gallery, description)
VALUES (1, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pomme-golden.png', TRUE, 'Pomme Golden jaune-dorée brillante sur fond blanc'),
       (2, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pomme-jonagold.png', TRUE, 'Pomme Jonagold rouge-orangée avec légères rayures'),
       (3, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/oeufs-plein-air-6-oeufs.png', TRUE, 'Boîte d''œufs plein air - 6 œufs blancs de poules élevées en plein air'),
       (4, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pommes-de-terre-frieslander.png', TRUE, 'Pommes de terre Frieslander à peau claire'),
       (5, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-cheddar.png', TRUE, 'Chou-fleur Cheddar de couleur orange vif'),
       (6, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/fromage-de-chevre-le-charpeau.png', TRUE, 'Fromage de chèvre Le Charpeau avec croûte gris-blanche'),
       (7, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pomme-granny-smith.jpg', TRUE, 'Pomme Granny Smith vert vif brillante'),
       (8, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pommes-de-terre-nicolas.jpg', TRUE, 'Pommes de terre Nicolas à peau jaune et à la chair ferme'),
       (9, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/brocoli.png', TRUE, 'Tête de brocoli vert foncé avec tige'),
       (10, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-d-erfurt-boule-de-neige.jpg', TRUE, 'Chou-fleur d''Erfurt Boule de Neige blanc à pomme dense'),
       (11, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-violet-de-sicile.jpg', TRUE, 'Chou-fleur Violet de Sicile à la teinte pourpre'),
       (12, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/fromage-de-herve.jpg', TRUE, 'Fromage de Herve à croûte orangée lavée'),
       (13, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-cheddar1.jpg', TRUE, 'Chou-fleur Cheddar entier posé sur une table en bois'),
       (14, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-cheddar2.jpg', TRUE, 'Bouquets de chou-fleur Cheddar'),
       (15, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-cheddar3.jpg', TRUE, 'Chou-fleur Cheddar sur le sol'),
       (16, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pomme-golden-1.jpg', TRUE, 'Pomme Golden vue de face'),
       (17, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pomme-golden-2.jpg', TRUE, 'Pomme Golden coupée en deux'),
       (18, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/pomme-golden-3.jpg', TRUE, 'Groupe de pommes Golden'),
       (19, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/carotte-flakkee.jpg', TRUE, 'Carotte flakkée'),
       (20, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/tomate-voyage.jpg', TRUE, 'Tomate voyage'),
       (21, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/haricots-mistik', TRUE, 'Haricots Mistik'),
       (22, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-cheddar4.jpg', TRUE, 'Un chou-fleur cheddar vu de près'),
       (23, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/oeufs-plein-air-12-oeufs.webp', TRUE, 'Boîte d'' œufs plein air - 12 œufs empilée'),
       (24, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/oeufs-bio-6-oeufs.webp', TRUE, 'Boîte d''œufs bio - 6 œufs avec label AB'),
       (25, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/oeufs-bio-12-oeufs.webp', TRUE, 'Boîte d''œufs bio - 12 œufs avec certification'),
       (26, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/laitue-blonde-de-paris.jpg', TRUE, 'Laitue Blonde de Paris (Batavia) aux feuilles frisées vert clair'),
       (27, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/courgette-blanche-d-egypte.webp', TRUE, 'Courgette Blanche d''Egypte allongée'),
       (28, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/carottes-cosmic-purple.webp', TRUE, 'Carottes Cosmic Purple à la peau violette'),
       (29, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/miel-de-pissenlit-bio-250gr.webp', TRUE, 'Miel de pissenlit bio 250gr ambré'),
       (30, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/cerise-napoleon.jpg', TRUE, 'Cerise Napoléon jaunes et rouges brillantes'),
       (31, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/fromage-de-herve2.webp', TRUE, 'Fromage de Herve à croûte lavée (vue 2)'),
       (32, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/brocoli1.avif', TRUE, 'Tête de brocoli foncé avec tige (vue alternative)'),
       (33, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/carotte-flakkee1.jpg', TRUE, 'Carotte flakkée rustique à peau orange'),
       (34, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-d-erfurt-boule-de-neige1.jpg', TRUE, 'Chou-fleur d''Erfurt Boule de Neige (vue de face)'),
       (35, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-violet-de-sicile1.jpg', TRUE, 'Chou-fleur Violet de Sicile (vue 1)'),
       (36, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-violet-de-sicile2.jpg', TRUE, 'Chou-fleur Violet de Sicile (vue 2)'),
       (37, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-violet-de-sicile3.jpg', TRUE, 'Chou-fleur Violet de Sicile (vue 3)'),
       (38, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/chou-fleur-violet-de-sicile4.jpg', TRUE, 'Chou-fleur Violet de Sicile (vue 4)'),
       (39, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/fromage-de-herve1.webp', TRUE, 'Fromage de Herve classique à croûte lavée'),
       (40, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/fromage-de-herve3.webp', TRUE, 'Fromage de Herve en coupe'),
       (41, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/gigot-d-agneau-desosse.jpg', TRUE, 'Gigot d''agneau désossé sur planche'),
       (42, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/gigot-d-agneau-desosse1.jpg', TRUE, 'Gigot d''agneau désossé vu du dessus'),
       (43, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/tomate-voyage1.jpg', TRUE, 'Tomates voyage (vue 1)'),
       (44, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/tomate-voyage2.webp', TRUE, 'Tomates voyage (vue 2)'),
       (45, 'https://imagestorage19.blob.core.windows.net/dev19/assets/images/tomate-voyage3.jpg', TRUE, 'Tomates voyage (vue 3)');

SELECT setval('photos_photo_id_seq', COALESCE((SELECT MAX(photo_id) FROM photos), 1),
              true);

-- Insertion of products
INSERT INTO products (product_id, description, name, product_type, unit)
VALUES (1, 'Pomme à chair ferme et à la saveur douce et délicate', 'Pomme Golden', 2, 1),
       (2, 'Pomme à chair ferme, croyante et au goût acidulé', 'Pomme Granny Smith', 2, 1),
       (3, 'Pomme très sucrée et peu acidulée', 'Pomme Jonagold', 2, 1),
       (4, 'Boite de 6 œufs de poules élevées en plein air', 'Œufs plein air - 6 œufs', 7, 2),
       (5, 'Boite de 12 œufs de poules élevées en plein air', 'Œufs plein air - 12 œufs', 7, 2),
       (6, 'Boite de 6 œufs bio', 'Œufs bio - 6 œufs', 7, 2),
       (7, 'Boite de 12 œufs bio', 'Œufs bio - 12 œufs', 7, 2),
       (8, 'Bon goût, idéale aussi pour la friture', 'Pommes de terre Frieslander', 1, 1),
       (9, 'Variété à chair jaune, ferme et très savoureuse', 'Pommes de terre Nicolas', 1, 1),
       (10, 'Se vend à la pièce, 500gr', 'Brocoli', 1, 2),
       (11, 'Texture craquante et goût prononcé', 'Chou-fleur d''Erfurt Boule de Neige', 1, 2),
       (12, 'Chou-fleur de couleur orange', 'Chou-fleur Cheddar', 1, 2),
       (13, 'Chou-fleur à la surprenante couleur violette', 'Chou-fleur Violet de Sicile', 1,
        2),
       (14,
        'Fromage à pâte molle à croûte lavée, obtenu à partir de lait de vache cru ou pasteurisé',
        'Fromage de Herve', 5, 2),
       (15,
        'Fromage produit à base de lait cru. La croûte blanche est saupoudrée de charbon végétal salé et la pâte est onctueuse. Se vend par pièces de 100gr',
        'Fromage de chèvre le Charpeau', 5, 2),
       (16, 'Variété rustique, tendre et sucrée, idéale pour soupes, purées et plats mijotés. Saveur authentique.', 'Carotte Flakkée', 1, 1),
       (17, 'Haricots extra-fins d''un beau pourpre foncé.', 'Haricots Mistik', 1, 1),
       (18, 'Excellente laitue de printemps, d’été et d’automne verte clair, pommée, ondulée et croquante.', 'Laitue Blonde de Paris', 1, 2),
       (19, 'Courgette ventrue à peau vert très pâle.', 'Courgette Blanche d''Egypte', 1, 1),
       (20, 'Carottes à la saveur sucrée, de couleur pourpre violet dont la chair est orangée.', 'Carottes Cosmic Purple', 1, 1),
       (21, 'Texture onctueuse cristallisée, arômes rappellent la richesse florale des prairies printanières.', 'Miel de Pissenlit Bio 250gr', 7, 2),
       (22, 'Cerise de couleur jaune marbrée de rouge, ferme et croquante.', 'Cerise Napoléon', 2, 1),
       (23, 'Variété polyvalente, juteuse et savoureuse, idéale pour les salades, sauces et plats méditerranéens.', 'Tomate Voyage', 1, 1);;

SELECT setval('products_product_id_seq', COALESCE((SELECT MAX(product_id) FROM products), 1),
              true);

-- Insertion of batches
INSERT INTO batches(batch_id, availability_date, delivery_date, proposal_date, status, unit_price,
                    manager_id, producer_id, product, photo, quantity)
VALUES (1, '2024-07-05', NULL, '2024-06-30', 'PENDING', 6.99, NULL, 3, 8, 4, 100),
       (2, '2024-07-05', NULL, '2024-06-30', 'PENDING', 1.70, NULL, 3, 12, 5, 50),
       (3, '2024-08-01', NULL, '2024-07-25', 'PENDING', 1.80, NULL, 3, 12, 5, 200),
       (4, '2024-05-28', NULL, '2024-05-22', 'PENDING', 8.50, NULL, 4, 15, 6, 32),
       (5, '2024-08-19', NULL, '2024-08-16', 'PENDING', 2.22, NULL, 5, 1, 1, 2),
       (6, '2024-09-25', NULL, '2024-09-15', 'PENDING', 1.98, NULL, 5, 1, 1, 2.5),
       (7, '2024-09-19', NULL, '2024-09-13', 'PENDING', 1.80, NULL, 5, 3, 2, 3),
       (8, '2024-10-01', NULL, '2024-09-25', 'DENIED', 2.50, 2, 3, 9, 8, 300),
       (9, '2024-11-15', NULL, '2024-11-10', 'DENIED', 3.00, 2, 3, 10, 9, 800),
       (10, '2024-12-01', '2024-12-05', '2024-11-20', 'ACCEPTED', 2.80, 6, 3, 11, 10, 50),
       (11, '2025-01-10', '2025-01-15', '2025-01-05', 'ACCEPTED', 3.50, 7, 3, 13, 11, 100),
       (12, '2024-01-05', '2024-01-05', '2024-12-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 50),
       (13, '2024-02-05', '2024-02-05', '2024-01-30', 'ACCEPTED', 6.99, 6, 3, 1, 1,100),
       (14, '2024-03-05', '2024-03-05', '2024-02-28', 'ACCEPTED', 6.99, 6, 3, 1, 1, 115),
       (15, '2024-04-05', '2024-04-05', '2024-03-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 110),
       (16, '2024-05-05', '2024-05-05', '2024-04-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 100),
       (17, '2024-06-05', '2024-06-05', '2024-05-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 115),
       (18, '2024-07-05', '2024-07-05', '2024-06-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 50),
       (19, '2024-08-05', '2024-08-05', '2024-07-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 100),
       (20, '2024-09-05', '2024-09-05', '2024-08-28', 'ACCEPTED', 6.99, 6, 3, 1, 1, 102),
       (21, '2024-10-05', '2024-10-05', '2024-09-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 110),
       (22, '2024-11-05', '2024-11-05', '2024-10-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 150),
       (23, '2024-12-05', '2024-12-05', '2024-11-30', 'ACCEPTED', 6.99, 6, 3, 1, 1, 115),
       (24, '2025-04-23', '2025-04-22', '2025-04-17', 'ACCEPTED', 2, 6, 3, 12, 22, 300),
       (25, '2025-04-14', '2025-04-15', '2025-04-10', 'ACCEPTED', 5.50, 2, 3, 1, 1, 100),
       (26, '2025-04-15', '2025-04-16', '2025-04-11', 'ACCEPTED', 3.20, 6, 4, 2, 7, 200),
       (27, '2025-04-16', '2025-04-17', '2025-04-12', 'ACCEPTED', 4.00, 7, 5, 3, 2, 150),
       (28, '2025-04-17', '2025-04-18', '2025-04-13', 'ACCEPTED', 2.80, 2, 3, 4, 3, 120),
       (29, '2025-04-18', '2025-04-19', '2025-04-14', 'ACCEPTED', 6.00, 6, 4, 5, 23, 180),
       (30, '2025-04-19', '2025-04-20', '2025-04-15', 'ACCEPTED', 7.50, 7, 5, 6, 24, 250),
       (31, '2025-04-20', '2025-04-21', '2025-04-16', 'ACCEPTED', 3.75, 2, 3, 7, 25, 300),
       (32, '2025-04-21', '2025-04-22', '2025-04-17', 'ACCEPTED', 5.25, 6, 4, 8, 4, 220),
       (33, '2025-04-22', '2025-04-23', '2025-04-18', 'ACCEPTED', 4.50, 7, 5, 9, 8, 170),
       (34, '2025-04-23', '2025-04-23', '2025-04-19', 'ACCEPTED', 6.80, 2, 3, 10, 9, 200),
       (35, '2025-04-24', NULL, '2025-04-20', 'ACCEPTED', 1.95, 7, 3, 17, 21, 3),
       (36, '2025-04-25', '2025-04-24', '2025-04-20', 'ACCEPTED', 0.73, NULL, 8, 18, 26, 67),
       (37, '2025-04-26', '2025-04-25', '2025-04-21', 'ACCEPTED', 3.75, NULL, 8, 19, 27, 300),
       (38, '2025-04-26', '2025-04-25', '2025-04-21', 'ACCEPTED', 2.99, NULL, 8, 17, 21, 220),
       (39, '2025-04-25', '2025-04-24', '2025-04-20', 'ACCEPTED', 3.22, NULL, 8, 20, 28, 185),
       (40, '2025-04-25', '2025-04-24', '2025-04-20', 'ACCEPTED', 11.90, NULL, 8, 21, 29, 8),
       (41, '2025-04-25', '2025-04-24', '2025-04-20', 'DENIED', 32, NULL, 8, 22, 30, 105);

SELECT setval('batches_batch_id_seq', COALESCE((SELECT MAX(batch_id) FROM batches), 1), true);

-- Insertion of notifications
INSERT INTO notifications (notification_id, notification_date, refusal_reason, status, batch)
VALUES (1, '2025-04-23', NULL, 'UNREAD', 36),
       (2, '2025-04-24', NULL, 'UNREAD', 37),
       (3, '2025-04-24', NULL, 'UNREAD', 38),
       (4, '2025-04-24', NULL, 'UNREAD', 39),
       (5, '2025-04-23', NULL, 'UNREAD', 40),
       (6, '2025-04-23', 'Prix trop élevé', 'UNREAD', 41);

SELECT setval('notifications_notification_id_seq', COALESCE((SELECT MAX(notification_id) FROM notifications), 1), true);
-- Stock creation for accepted batches
INSERT INTO stocks (stock_id, available_quantity, reserved_quantity, quantity_sold,
                    quantity_withdrawn, batch)
VALUES (1, 0, 0, 50, 0, 10),
       (2, 0, 0, 91, 9, 11),
       (3, 0, 0, 48, 2, 12),
       (4, 0, 0, 73, 27, 13),
       (5, 0, 0, 110, 5, 14),
       (6, 0, 0, 110, 0, 15),
       (7, 0, 0, 89, 7, 16),
       (8, 0, 0, 115, 0, 17),
       (9, 0, 0, 20, 30, 18),
       (10, 0, 0, 93, 7, 19),
       (11, 0, 0, 101, 1, 20),
       (12, 0, 0, 110, 0, 21),
       (13, 0, 0, 149, 1, 22),
       (14, 0, 0, 113, 2, 23),
       (15, 300, 0, 0, 0, 24),
       (16, 100, 0, 0, 0, 25),
       (17, 200, 0, 0, 0, 26),
       (18, 150, 0, 0, 0, 27),
       (19, 120, 0, 0, 0, 28),
       (20, 180, 0, 0, 0, 29),
       (21, 250, 0, 0, 0, 30),
       (22, 300, 0, 0, 0, 31),
       (23, 220, 0, 0, 0, 32),
       (24, 170, 0, 0, 0, 33),
       (25, 200, 0, 0, 0, 34),
       (26, 67, 3, 0, 0, 36),
       (27, 300, 4, 0, 0, 37),
       (28, 0, 0, 220, 0, 38),
       (29, 0, 0, 185, 0, 39),
       (30, 8, 2, 0, 0, 40);
SELECT setval('stocks_stock_id_seq', COALESCE((SELECT MAX(stock_id) FROM stocks), 1), true);

-- Insertion of reservation
INSERT INTO reservations(reservation_num, reservation_date, retrieval_date, status, customer)
VALUES (1, DEFAULT, '2025-06-06', 'ABANDONED', 1),
       (2, DEFAULT, '2025-06-06', 'CANCELLED', 1),
       (3, DEFAULT, '2025-04-24', 'RETRIEVED', 1),
       (4, DEFAULT, '2025-05-15', 'TO_RETRIEVE', 11),
       (5, DEFAULT, '2025-05-15', 'TO_RETRIEVE', 11),
       (6, DEFAULT, '2025-05-06', 'RETRIEVED', 11),
       (7, DEFAULT, '2025-04-29', 'ABANDONED', 11),
       (8, DEFAULT, '2025-04-28', 'CANCELLED', 11);
SELECT setval('reservations_reservation_num_seq', COALESCE((SELECT MAX(reservation_num) FROM reservations), 1), true);

-- Insertion of reservation_lines
INSERT INTO reservation_lines(reservation_line_id, batch, quantity, reservation)
VALUES (1,1, 5, 1),
       (2, 2, 3,  2),
       (3, 3, 4, 3),
       (4, 36, 3, 4),
       (5, 40, 2, 4),
       (6, 37, 4,  5),
       (7, 39, 10,  6),
       (8, 38, 3,  7),
       (9, 38, 3,  8);
SELECT setval('reservation_lines_reservation_line_id_seq', COALESCE((SELECT MAX(reservation_line_id) FROM reservation_lines), 1), true);
