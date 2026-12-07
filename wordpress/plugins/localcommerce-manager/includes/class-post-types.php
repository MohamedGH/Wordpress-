<?php
/**
 * Custom Post Types, Taxonomies et Block Bindings API pour les commerces.
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_Post_Types {

	/**
	 * Initialise l'enregistrement des CPT et des Block Bindings.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_action( 'init', array( __CLASS__, 'register_block_bindings' ) );
	}

	/**
	 * Enregistre les types de contenus métier et taxonomies.
	 */
	public static function register() {
		register_post_type(
			'lc_product',
			array(
				'labels'       => array(
					'name'          => __( 'Produits', 'localcommerce-manager' ),
					'singular_name' => __( 'Produit', 'localcommerce-manager' ),
					'add_new_item'  => __( 'Ajouter un produit', 'localcommerce-manager' ),
				),
				'public'       => true,
				'show_in_rest' => true,
				'has_archive'  => true,
				'menu_icon'    => 'dashicons-cart',
				'supports'     => array( 'title', 'editor', 'thumbnail', 'excerpt', 'custom-fields' ),
				'rewrite'      => array( 'slug' => 'produits' ),
			)
		);

		register_taxonomy(
			'lc_product_cat',
			array( 'lc_product' ),
			array(
				'labels'       => array(
					'name'          => __( 'Catégories produits', 'localcommerce-manager' ),
					'singular_name' => __( 'Catégorie', 'localcommerce-manager' ),
				),
				'hierarchical' => true,
				'show_in_rest' => true,
				'rewrite'      => array( 'slug' => 'rayon' ),
			)
		);

		register_post_type(
			'lc_inquiry',
			array(
				'labels'       => array(
					'name'          => __( 'Demandes clients', 'localcommerce-manager' ),
					'singular_name' => __( 'Demande client', 'localcommerce-manager' ),
				),
				'public'       => false,
				'show_ui'      => false,
				'show_in_rest' => false,
				'supports'     => array( 'title', 'editor' ),
			)
		);

		$meta_fields = array(
			'_lc_price'       => 'number',
			'_lc_unit'        => 'string',
			'_lc_origin'      => 'string',
			'_lc_unit_cost'   => 'number',
			'_lc_in_stock'    => 'boolean',
			'_lc_featured'    => 'boolean',
		);

		foreach ( $meta_fields as $key => $type ) {
			register_post_meta(
				'lc_product',
				$key,
				array(
					'type'          => $type,
					'single'        => true,
					'show_in_rest'  => true,
					'auth_callback' => static function () {
						return current_user_can( 'edit_pages' );
					},
				)
			);
		}
	}

	/**
	 * Enregistre la source Block Bindings native WordPress 6.5+ pour éviter la ressaisie.
	 */
	public static function register_block_bindings() {
		if ( ! function_exists( 'register_block_bindings_source' ) ) {
			return;
		}

		register_block_bindings_source(
			'localcommerce/shop-info',
			array(
				'label'              => __( 'Informations du commerce', 'localcommerce-manager' ),
				'get_value_callback' => array( __CLASS__, 'get_bound_shop_value' ),
			)
		);
	}

	/**
	 * Résout les clés liées dynamiquement aux paramètres du commerce.
	 *
	 * @param array $source_args Arguments de liaison (key).
	 * @return string
	 */
	public static function get_bound_shop_value( $source_args ) {
		$key = isset( $source_args['key'] ) ? sanitize_key( $source_args['key'] ) : '';
		$settings = get_option( 'lc_shop_settings', array() );

		$allowed = array(
			'shop_name',
			'trade_label',
			'phone',
			'whatsapp',
			'email',
			'address',
			'city',
			'hours_summary',
		);

		if ( ! in_array( $key, $allowed, true ) ) {
			return '';
		}

		return isset( $settings[ $key ] ) ? esc_html( (string) $settings[ $key ] ) : '';
	}
}
