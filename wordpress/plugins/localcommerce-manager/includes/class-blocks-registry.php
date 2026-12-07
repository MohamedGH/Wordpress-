<?php
/**
 * Enregistrement des 20 blocs Gutenberg métier LocalCommerce.
 *
 * Utilise l'API officielle register_block_type() et la récupération dynamique
 * des contenus WordPress / CPT sans obliger le commerçant à ressaisir les données.
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_Blocks_Registry {

	/**
	 * Liste canonique des 20 blocs métier.
	 *
	 * @return string[]
	 */
	public static function get_block_slugs() {
		return array(
			'hero-banner',
			'business-presentation',
			'text-image',
			'photo-gallery',
			'product-catalog',
			'product-grid',
			'product-card',
			'categories',
			'opening-hours',
			'contact-details',
			'location-map',
			'call-button',
			'whatsapp-button',
			'contact-form',
			'customer-reviews',
			'services',
			'news',
			'promotions',
			'anti-waste',
			'site-footer',
		);
	}

	/**
	 * Initialise l'enregistrement des blocs et de la catégorie Gutenberg.
	 */
	public static function init() {
		add_filter( 'block_categories_all', array( __CLASS__, 'register_block_category' ), 10, 2 );
		add_action( 'init', array( __CLASS__, 'register_blocks' ) );
		add_action( 'enqueue_block_editor_assets', array( __CLASS__, 'enqueue_editor_scripts' ) );
	}

	/**
	 * Ajoute la catégorie "Blocs Commerce" dans l'inserteur Gutenberg.
	 *
	 * @param array $categories Catégories existantes.
	 * @return array
	 */
	public static function register_block_category( $categories ) {
		return array_merge(
			array(
				array(
					'slug'  => 'localcommerce',
					'title' => __( 'LocalCommerce — Blocs Métier', 'localcommerce-manager' ),
				),
			),
			$categories
		);
	}

	/**
	 * Enregistre chaque bloc à partir de son block.json ou de son rendu dynamique.
	 */
	public static function register_blocks() {
		foreach ( self::get_block_slugs() as $slug ) {
			$block_dir = LC_MANAGER_PATH . 'blocks/' . $slug;
			if ( file_exists( $block_dir . '/block.json' ) ) {
				register_block_type( $block_dir );
			} else {
				register_block_type(
					'localcommerce/' . $slug,
					array(
						'api_version'     => 3,
						'title'           => ucwords( str_replace( '-', ' ', $slug ) ),
						'category'        => 'localcommerce',
						'render_callback' => static function ( $attributes ) use ( $slug ) {
							return self::render_dynamic_block( $slug, $attributes );
						},
					)
				);
			}
		}
	}

	/**
	 * Charge les scripts d'édition Gutenberg natifs basés sur @wordpress/*.
	 */
	public static function enqueue_editor_scripts() {
		wp_enqueue_script(
			'localcommerce-blocks-editor',
			LC_MANAGER_URL . 'assets/js/blocks-editor.js',
			array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n', 'wp-data' ),
			LC_MANAGER_VERSION,
			true
		);
	}

	/**
	 * Rendu serveur sécurisé (SSR) des blocs dynamiques liés aux données WP.
	 *
	 * @param string $slug       Identifiant du bloc.
	 * @param array  $attributes Attributs du bloc.
	 * @return string
	 */
	public static function render_dynamic_block( $slug, $attributes ) {
		$settings = get_option( 'lc_shop_settings', array() );
		$title    = isset( $attributes['title'] ) ? esc_html( $attributes['title'] ) : '';

		ob_start();
		echo '<section class="lc-block lc-block-' . esc_attr( $slug ) . '">';

		switch ( $slug ) {
			case 'product-catalog':
			case 'product-grid':
				$products = get_posts(
					array(
						'post_type'      => 'lc_product',
						'posts_per_page' => isset( $attributes['limit'] ) ? absint( $attributes['limit'] ) : 6,
						'post_status'    => 'publish',
					)
				);
				if ( $title ) {
					echo '<h2>' . $title . '</h2>';
				}
				echo '<div class="lc-products-grid">';
				foreach ( $products as $product ) {
					$price = get_post_meta( $product->ID, '_lc_price', true );
					echo '<article class="lc-product-item">';
					echo '<h3>' . esc_html( get_the_title( $product ) ) . '</h3>';
					if ( $price ) {
						echo '<p class="lc-price">' . esc_html( number_format_i18n( (float) $price, 2 ) ) . ' €</p>';
					}
					echo '</article>';
				}
				echo '</div>';
				break;

			case 'promotions':
			case 'anti-waste':
				$kind   = 'anti-waste' === $slug ? 'anti_waste' : 'promotion';
				$offers = LocalCommerce_Promotions_Waste::get_offers( $kind );
				if ( $title ) {
					echo '<h2>' . $title . '</h2>';
				}
				echo '<div class="lc-offers-list">';
				foreach ( $offers as $offer ) {
					echo '<div class="lc-offer-card">';
					echo '<strong>' . esc_html( $offer['title'] ) . '</strong> ';
					echo '<span>' . esc_html( number_format_i18n( (float) $offer['reduced_price'], 2 ) ) . ' €</span>';
					echo '</div>';
				}
				echo '</div>';
				break;

			case 'opening-hours':
				$hours = isset( $settings['hours_summary'] ) ? $settings['hours_summary'] : __( 'Mardi - Samedi : 08h00 - 19h30', 'localcommerce-manager' );
				echo '<h2>' . esc_html__( 'Horaires d’ouverture', 'localcommerce-manager' ) . '</h2>';
				echo '<p>' . esc_html( $hours ) . '</p>';
				break;

			case 'contact-details':
				echo '<h2>' . esc_html__( 'Coordonnées', 'localcommerce-manager' ) . '</h2>';
				echo '<p>' . esc_html( $settings['address'] ?? '' ) . '</p>';
				echo '<p>' . esc_html( $settings['phone'] ?? '' ) . '</p>';
				break;

			case 'call-button':
				$phone = preg_replace( '/[^0-9+]/', '', $settings['phone'] ?? '' );
				echo '<a class="wp-block-button__link wp-element-button" href="tel:' . esc_attr( $phone ) . '">' . esc_html( $attributes['label'] ?? __( 'Appeler la boutique', 'localcommerce-manager' ) ) . '</a>';
				break;

			case 'whatsapp-button':
				$wa = preg_replace( '/[^0-9]/', '', $settings['whatsapp'] ?? '' );
				echo '<a class="wp-block-button__link wp-element-button" href="https://wa.me/' . esc_attr( $wa ) . '">' . esc_html( $attributes['label'] ?? __( 'Commander sur WhatsApp', 'localcommerce-manager' ) ) . '</a>';
				break;

			default:
				if ( $title ) {
					echo '<h2>' . $title . '</h2>';
				}
				if ( ! empty( $attributes['body'] ) ) {
					echo '<p>' . wp_kses_post( $attributes['body'] ) . '</p>';
				}
				break;
		}

		echo '</section>';
		return ob_get_clean();
	}
}
