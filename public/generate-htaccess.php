<?php
// Define .htaccess content
$htaccessContent = <<<HTACCESS
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Canonical host for SEO: 301 www -> non-www (one hop, straight to https)
  RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
  RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
  RewriteRule ^index\.html$ - [L]

  # /api/* never exists on this host (the data API lives on buyindiahomes.in).
  # Google picks these paths up from the prerendered payload keys; answering
  # them with the SPA's 200 got them indexed. 410 Gone drops them for good.
  RewriteRule ^api(/|$) - [G,L]

  # Leftover WordPress post URLs (/2024/11/29/slug/) -> home, not a soft-404.
  RewriteRule ^[0-9]{4}/[0-9]{2}/ / [R=301,L]

  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
HTACCESS;

// Write to .htaccess file
$fileCreated = file_put_contents(".htaccess", $htaccessContent);

if ($fileCreated !== false) {
    echo ".htaccess file created successfully.";
} else {
    echo "Failed to create .htaccess file.";
}
?>
