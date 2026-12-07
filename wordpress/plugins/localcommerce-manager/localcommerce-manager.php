<?php
/**
 * Plugin Name: LocalCommerce Manager
 * Plugin URI: https://localcommerce.fr/plugins/localcommerce-manager
 * Description: Plugin métier complet pour la digitalisation des commerces de proximité : blocs Gutenberg natifs, profils métiers, rôles et verrouillage contentOnly, catalogue, promotions, anti-gaspillage, suivi des pertes et démonstrateur multi-métiers.
 * Version: 1.0.0
 * Requires at least: 6.5
 * Requires PHP: 8.1
 * Author: LocalCommerce Engineering
 * Text Domain: localcommerce-manager
 * Domain Path: /languages
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'LC_MANAGER_VERSION', '1.0.0' );
define( 'LC_DB_VERSION', '1.0.0' );
define( 'LC_MANAGER_PATH', plugin_dir_path( __FILE__ ) );
define( 'LC_MANAGER_URL', plugin_dir_url( __FILE__ ) );

require_once LC_MANAGER_PATH . 'includes/class-roles.php';
require_once LC_MANAGER_PATH . 'includes/class-post-types.php';
require_once LC_MANAGER_PATH . 'includes/class-promotions-waste.php';
require_once LC_MANAGER_PATH . 'includes/class-patterns.php';
require_once LC_MANAGER_PATH . 'includes/class-admin-ui.php';
require_once LC_MANAGER_PATH . 'includes/class-demo-switcher.php';
require_once LC_MANAGER_PATH . 'includes/class-rest-api.php';
require_once LC_MANAGER_PATH . 'includes/class-blocks-registry.php';

/**
 * Classe principale d'orchestration du plugin LocalCommerce Manager.
 */
final class LocalCommerce_Manager {

	/**
	 * Instance unique.
	 *
	 * @var LocalCommerce_Manager|null
	 */
	private static $instance = null;

	/**
	 * Retourne l'instance unique.
	 *
	 * @return LocalCommerce_Manager
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Constructeur privé.
	 */
	private function __construct() {
		add_action( 'plugins_loaded', array( $this, 'maybe_run_migrations' ) );

		LocalCommerce_Roles::init();
		LocalCommerce_Post_Types::init();
		LocalCommerce_Promotions_Waste::init();
		LocalCommerce_Patterns::init();
		LocalCommerce_Admin_UI::init();
		LocalCommerce_Demo_Switcher::init();
		LocalCommerce_REST_API::init();
		LocalCommerce_Blocks_Registry::init();
	}

	/**
	 * Activation : création des rôles, tables et options par défaut.
	 */
	public static function activate() {
		LocalCommerce_Roles::register_roles_and_caps();
		LocalCommerce_Post_Types::register();
		LocalCommerce_Promotions_Waste::install_tables();
		update_option( 'lc_db_version', LC_DB_VERSION );
		flush_rewrite_rules();
	}

	/**
	 * Désactivation : nettoyage des permaliens sans suppression destructrice des données.
	 */
	public static function deactivate() {
		flush_rewrite_rules();
	}

	/**
	 * Exécute les migrations de schéma si la version stockée diffère.
	 */
	public function maybe_run_migrations() {
		$installed_version = get_option( 'lc_db_version', '0.0.0' );
		if ( version_compare( $installed_version, LC_DB_VERSION, '<' ) ) {
			LocalCommerce_Promotions_Waste::install_tables();
			update_option( 'lc_db_version', LC_DB_VERSION );
		}
	}
}

register_activation_hook( __FILE__, array( 'LocalCommerce_Manager', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'LocalCommerce_Manager', 'deactivate' ) );

LocalCommerce_Manager::instance();
