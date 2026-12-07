<?php
/**
 * Démonstrateur commercial multi-métiers réservé exclusivement à l'administrateur de la solution.
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_Demo_Switcher {

	/**
	 * Initialise le mode démonstration agence.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'register_agency_menu' ) );
		add_action( 'admin_post_lc_switch_demo_trade', array( __CLASS__, 'handle_switch_trade' ) );
		add_action( 'wp_footer', array( __CLASS__, 'render_fullscreen_demo_bar' ) );
	}

	/**
	 * Ajoute la console de démonstration uniquement pour les administrateurs agence.
	 */
	public static function register_agency_menu() {
		if ( ! current_user_can( 'lc_access_agency_demo' ) && ! current_user_can( 'manage_options' ) ) {
			return;
		}

		add_submenu_page(
			'localcommerce-dashboard',
			__( 'Démonstrateur Agence', 'localcommerce-manager' ),
			__( 'Démonstrateur', 'localcommerce-manager' ),
			'manage_options',
			'localcommerce-demo',
			array( __CLASS__, 'render_demo_console' )
		);
	}

	/**
	 * Bascule instantanément le métier et le modèle graphique sans réinstaller WordPress.
	 */
	public static function handle_switch_trade() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Accès réservé à l’agence.', 'localcommerce-manager' ), 403 );
		}
		check_admin_referer( 'lc_switch_demo_nonce', 'lc_nonce' );

		$trade   = isset( $_POST['trade_slug'] ) ? sanitize_key( wp_unslash( $_POST['trade_slug'] ) ) : 'boulangerie';
		$variant = isset( $_POST['style_variant'] ) ? sanitize_key( wp_unslash( $_POST['style_variant'] ) ) : 'tradition';

		update_option( 'lc_active_demo_trade', $trade );
		update_option( 'lc_active_demo_variant', $variant );

		wp_safe_redirect( home_url( '/?lc_demo_fullscreen=1' ) );
		exit;
	}

	/**
	 * Affiche le bandeau discret de retour console en mode démonstration plein écran.
	 */
	public static function render_fullscreen_demo_bar() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		if ( empty( $_GET['lc_demo_fullscreen'] ) ) {
			return;
		}
		?>
		<div class="lc-demo-return-bar" style="position:fixed;bottom:16px;right:16px;z-index:99999;background:#0f172a;color:#fff;padding:10px 16px;border-radius:8px;">
			<a href="<?php echo esc_url( admin_url( 'admin.php?page=localcommerce-demo' ) ); ?>" style="color:#fff;text-decoration:none;font-weight:600;">
				<?php echo esc_html__( 'Retour à la console de démonstration', 'localcommerce-manager' ); ?>
			</a>
		</div>
		<?php
	}

	/**
	 * Rend la vue console de sélection métier.
	 */
	public static function render_demo_console() {
		?>
		<div class="wrap">
			<h1><?php echo esc_html__( 'Démonstrateur commercial multi-métiers', 'localcommerce-manager' ); ?></h1>
			<div id="localcommerce-demo-root"></div>
		</div>
		<?php
	}
}
