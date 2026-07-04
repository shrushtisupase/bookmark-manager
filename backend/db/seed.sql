-- Demo user (password: demo123)
INSERT INTO users (name, email, password_hash) VALUES 
('Demo User', 'demo@example.com', '$2b$10$8ZqFQ7X5xYZf9QXGJZc0OuY5z4yF1xHXxvJ3xJ3xJ3xJ3xJ3xJ3xJ');

-- Folders for demo user
INSERT INTO folders (user_id, parent_folder_id, name) VALUES 
(1, NULL, 'Work'),
(1, NULL, 'Personal'),
(1, NULL, 'Learning'),
(1, 1, 'Projects'),
(1, 1, 'Clients'),
(1, 3, 'JavaScript'),
(1, 3, 'Design');

-- Tags
INSERT INTO tags (name) VALUES 
('development'),
('design'),
('productivity'),
('tutorial'),
('reference'),
('inspiration'),
('tools');

-- Sample bookmarks
INSERT INTO bookmarks (user_id, folder_id, url, title, favicon, description, is_favorite) VALUES 
(1, 1, 'https://github.com', 'GitHub', 'https://github.com/favicon.ico', 'Code hosting platform', true),
(1, 4, 'https://react.dev', 'React Documentation', 'https://react.dev/favicon.ico', 'Official React docs', false),
(1, 6, 'https://javascript.info', 'JavaScript.info', 'https://javascript.info/img/favicon/favicon.png', 'Modern JavaScript Tutorial', false),
(1, 7, 'https://dribbble.com', 'Dribbble', 'https://cdn.dribbble.com/assets/favicon-63b2904a073c89b52b19aa08cebc16a154bcf83fee8ecc6439968b1e6db569c7.ico', 'Design inspiration', true),
(1, 2, 'https://gmail.com', 'Gmail', 'https://ssl.gstatic.com/ui/v1/icons/mail/rfr/gmail.ico', 'Email service', false),
(1, 3, 'https://css-tricks.com', 'CSS-Tricks', 'https://css-tricks.com/favicon.svg', 'Web design articles', false);

-- Link bookmarks to tags
INSERT INTO bookmarks_tags (bookmark_id, tag_id) VALUES 
(1, 1), (1, 5),
(2, 1), (2, 4), (2, 5),
(3, 1), (3, 4),
(4, 2), (4, 6),
(5, 3),
(6, 2), (6, 4), (6, 5);
