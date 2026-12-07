<?php
/**
 * LocalCommerce Theme functions and setup.
 *
 * Responsabilité strictement limitée à la couche présentation et au support Gutenberg/FSE.
 * Aucune logique métier ni gestion de données n'est stockée dans le thème.
 *
 * @package LocalCommerce_Theme
 * @since 1.0.0
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'localcommerce_theme_setup' ) ) :
	/**
	 * Configure le support natif Gutenberg et FSE.
	 */
	function localcommerce_theme_setup() {
		add_theme_support( 'wp-block-styles' );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'editor-styles' );
		add_theme_support( 'align-wide' );
		add_theme_support( 'title-tag' );
		add_theme_support( 'post-thumbnails' );

		add_editor_style( 'style.css' );

		register_nav_menus(
			array(
				'primary' => __( 'Navigation principale boutique', 'localcommerce-theme' ),
				'footer'  => __( 'Navigation pied de page', 'localcommerce-theme' ),
			)
		);
	}
endif;
add_action( 'after_setup_theme', 'localcommerce_theme_setup' );

/**
 * Charge les feuilles de style publiques et polices du thème.
 */
function localcommerce_theme_enqueue_assets() {
	wp_enqueue_style(
		'localcommerce-theme-style',
		get_stylesheet_uri(),
		array(),
		wp_get_theme()->get( 'Version' )
	);

	wp_enqueue_style(
		'localcommerce-theme-fonts',
		'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:wght@500;700&family=Plus+Jakarta+Sans:wght@600;700&display=swap',
		array(),
		null
	);
}
add_action( 'wp_enqueue_scripts', 'localcommerce_theme_enqueue_assets' );
