# LocalCommerce — Installation WordPress (Thème FSE + Plugin Métier)

## Prérequis serveur
- WordPress **6.5+** (recommandé 6.6+) avec éditeur de blocs Gutenberg natif et Block Bindings API
- **PHP 8.1+** et MySQL 8.0 / MariaDB 10.6+
- Aucun constructeur de pages tiers (ni Elementor, ni Divi, ni Bricks, ni WPBakery, ni Beaver Builder)

## Procédure d'installation et d'activation
1. Copier `wordpress/themes/localcommerce-theme` dans `wp-content/themes/localcommerce-theme`.
2. Copier `wordpress/plugins/localcommerce-manager` dans `wp-content/plugins/localcommerce-manager`.
3. Dans WordPress > **Extensions**, activer **LocalCommerce Manager** (crée automatiquement le rôle `localcommerce_merchant`, les capacités, et les tables `wp_lc_offers` / `wp_lc_waste_logs`).
4. Dans WordPress > **Apparence > Thèmes**, activer **LocalCommerce Theme**.
5. Attribuer le rôle **Commerçant LocalCommerce** aux comptes clients finaux ; conserver **Administrateur** pour la gestion globale agence (modèles, verrouillage `contentOnly`, démonstrateur multi-métiers).
