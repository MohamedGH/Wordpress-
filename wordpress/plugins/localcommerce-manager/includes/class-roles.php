<?php
/**
 * Gestion des rôles, capacités WordPress natives et verrouillage Gutenberg (contentOnly).
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_Roles {

	/**
	 * Initialise les hooks de permissions et de verrouillage d'éditeur.
	 */
	public static function init() {
		add_filter( 'block_editor_settings_all', array( __CLASS__, 'configure_editor_locking' ), 10, 2 );
		add_filter( 'allowed_block_types_all', array( __CLASS__, 'filter_allowed_blocks' ), 10, 2 );
	}

	/**
	 * Enregistre le rôle Commerçant et enrichit le rôle Administrateur.
	 */
	public static function register_roles_and_caps() {
		$merchant_caps = array(
			'read'                     => true,
			'upload_files'             => true,
			'edit_pages'               => true,
			'edit_published_pages'     => true,
			'publish_pages'            => true,
			'delete_pages'             => true,
			'delete_published_pages'   => true,
			'edit_lc_products'         => true,
			'publish_lc_products'      => true,
			'delete_lc_products'       => true,
			'lc_manage_promotions'     => true,
			'lc_manage_waste'          => true,
			'lc_manage_shop_settings'  => true,
		);

		remove_role( 'localcommerce_merchant' );
		add_role(
			'localcommerce_merchant',
			__( 'Commerçant LocalCommerce', 'localcommerce-manager' ),
			$merchant_caps
		);

		$admin_role = get_role( 'administrator' );
		if ( $admin_role ) {
			foreach ( array_keys( $merchant_caps ) as $cap ) {
				$admin_role->add_cap( $cap );
			}
			$admin_role->add_cap( 'lc_manage_templates' );
			$admin_role->add_cap( 'lc_manage_trades' );
			$admin_role->add_cap( 'lc_access_agency_demo' );
		}
	}

	/**
	 * Vérifie si l'utilisateur courant est un administrateur de la solution.
	 *
	 * @return bool
	 */
	public static function is_solution_admin() {
		return current_user_can( 'lc_manage_templates' ) || current_user_can( 'manage_options' );
	}

	/**
	 * Configure les permissions Gutenberg : verrouillage structurel pour les commerçants.
	 *
	 * @param array                   $settings Paramètres de l'éditeur.
	 * @param WP_Block_Editor_Context $context  Contexte d'édition.
	 * @return array
	 */
	public static function configure_editor_locking( $settings, $context ) {
		if ( ! self::is_solution_admin() ) {
			$settings['canLockBlocks']           = false;
			$settings['codeEditingEnabled']      = false;
			$settings['enableCustomFields']      = false;
			$settings['__experimentalBlockBindingsSupported'] = true;
		} else {
			$settings['canLockBlocks']           = true;
			$settings['codeEditingEnabled']      = true;
		}
		return $settings;
	}

	/**
	 * Limite les blocs disponibles pour les commerçants afin d'éviter la casse de mise en page.
	 *
	 * @param bool|string[]           $allowed_blocks Blocs autorisés.
	 * @param WP_Block_Editor_Context $context        Contexte d'édition.
	 * @return bool|string[]
	 */
	public static function filter_allowed_blocks( $allowed_blocks, $context ) {
		if ( self::is_solution_admin() ) {
			return $allowed_blocks;
		}

		$core_allowed = array(
			'core/paragraph',
			'core/heading',
			'core/image',
			'core/gallery',
			'core/buttons',
			'core/button',
			'core/columns',
			'core/column',
			'core/group',
			'core/list',
			'core/separator',
		);

		$business_blocks = array_map(
			static function ( $slug ) {
				return 'localcommerce/' . $slug;
			},
			LocalCommerce_Blocks_Registry::get_block_slugs()
		);

		return array_merge( $core_allowed, $business_blocks );
	}
}
