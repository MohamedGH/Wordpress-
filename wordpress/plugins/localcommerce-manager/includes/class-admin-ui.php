<?php
/**
 * Interface d'administration simplifiée en français et masquage des menus techniques WP.
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_Admin_UI {

	/**
	 * Initialise les menus simplifiés dans l'administration WordPress.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'register_menus' ), 99 );
	}

	/**
	 * Enregistre l'espace LocalCommerce et masque les menus techniques pour les commerçants.
	 */
	public static function register_menus() {
		if ( ! LocalCommerce_Roles::is_solution_admin() ) {
			remove_menu_page( 'edit.php' );
			remove_menu_page( 'edit-comments.php' );
			remove_menu_page( 'tools.php' );
			remove_menu_page( 'plugins.php' );
			remove_menu_page( 'options-general.php' );
			remove_menu_page( 'themes.php' );
		}

		add_menu_page(
			__( 'LocalCommerce', 'localcommerce-manager' ),
			__( 'Mon Commerce', 'localcommerce-manager' ),
			'read',
			'localcommerce-dashboard',
			array( __CLASS__, 'render_dashboard_shell' ),
			'dashicons-store',
			2
		);

		$submenus = array(
			'localcommerce-dashboard'   => __( 'Tableau de bord', 'localcommerce-manager' ),
			'edit.php?post_type=page'   => __( 'Pages', 'localcommerce-manager' ),
			'localcommerce-appearance'  => __( 'Apparence et modèles', 'localcommerce-manager' ),
			'edit.php?post_type=lc_product' => __( 'Catalogue', 'localcommerce-manager' ),
			'edit-tags.php?taxonomy=lc_product_cat&post_type=lc_product' => __( 'Catégories', 'localcommerce-manager' ),
			'localcommerce-promotions'  => __( 'Promotions', 'localcommerce-manager' ),
			'localcommerce-anti-waste'  => __( 'Anti-gaspillage', 'localcommerce-manager' ),
			'localcommerce-pertes'      => __( 'Suivi des pertes', 'localcommerce-manager' ),
			'upload.php'                => __( 'Médias', 'localcommerce-manager' ),
			'localcommerce-inquiries'   => __( 'Demandes clients', 'localcommerce-manager' ),
			'localcommerce-settings'    => __( 'Paramètres du commerce', 'localcommerce-manager' ),
		);

		foreach ( $submenus as $slug => $title ) {
			if ( false === strpos( $slug, '.php' ) ) {
				add_submenu_page(
					'localcommerce-dashboard',
					$title,
					$title,
					'read',
					$slug,
					array( __CLASS__, 'render_dashboard_shell' )
				);
			}
		}
	}

	/**
	 * Rend le conteneur d'administration LocalCommerce.
	 */
	public static function render_dashboard_shell() {
		$current_page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : 'localcommerce-dashboard';
		?>
		<div class="wrap localcommerce-admin-wrap">
			<h1><?php echo esc_html__( 'LocalCommerce — Espace Commerçant', 'localcommerce-manager' ); ?></h1>
			<p><?php echo esc_html( sprintf( __( 'Section active : %s', 'localcommerce-manager' ), $current_page ) ); ?></p>
			<div id="localcommerce-admin-root" data-section="<?php echo esc_attr( $current_page ); ?>"></div>
		</div>
		<?php
	}
}
