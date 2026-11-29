<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?php echo htmlspecialchars((string) ($page_title ?? 'Phone Staging'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); ?></title>
<?php if (is_file(__DIR__ . '/style.css')): ?>
<link rel="stylesheet" href="/style.css">
<?php endif; ?>
</head>
<body>
