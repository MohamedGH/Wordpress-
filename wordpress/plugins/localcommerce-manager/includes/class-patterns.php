<?php
/**
 * Bibliothèque de Block Patterns multi-métiers pour Gutenberg.
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_Patterns {

	/**
	 * Initialise les catégories et modèles Gutenberg.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register_pattern_categories' ) );
		add_action( 'init', array( __CLASS__, 'register_trade_patterns' ) );
	}

	/**
	 * Enregistre les catégories de modèles par métier.
	 */
	public static function register_pattern_categories() {
		$categories = array(
			'lc-boulangerie'  => __( 'LocalCommerce — Boulangerie', 'localcommerce-manager' ),
			'lc-boucherie'    => __( 'LocalCommerce — Boucherie', 'localcommerce-manager' ),
			'lc-fleuriste'    => __( 'LocalCommerce — Fleuriste', 'localcommerce-manager' ),
			'lc-epicerie'     => __( 'LocalCommerce — Épicerie', 'localcommerce-manager' ),
			'lc-pret-a-porter'=> __( 'LocalCommerce — Prêt-à-porter', 'localcommerce-manager' ),
			'lc-decoration'   => __( 'LocalCommerce — Décoration', 'localcommerce-manager' ),
			'lc-artisanat'    => __( 'LocalCommerce — Artisanat', 'localcommerce-manager' ),
		);

		foreach ( $categories as $slug => $label ) {
			register_block_pattern_category( $slug, array( 'label' => $label ) );
		}
	}

	/**
	 * Enregistre des Block Patterns avec verrouillage contentOnly.
	 */
	public static function register_trade_patterns() {
		if ( ! function_exists( 'register_block_pattern' ) ) {
			return;
		}

		register_block_pattern(
			'localcommerce/boulangerie-accueil',
			array(
				'title'       => __( 'Boulangerie — Page d’accueil complète', 'localcommerce-manager' ),
				'categories'  => array( 'lc-boulangerie' ),
				'description' => __( 'Bannière matinale, savoir-faire levain, produits du jour, paniers anti-gaspillage et horaires.', 'localcommerce-manager' ),
				'content'     => '<!-- wp:group {"templateLock":"contentOnly","layout":{"type":"constrained"}} -->
<div class="wp-block-group">
<!-- wp:localcommerce/hero-banner {"title":"Pains au levain naturel cuits au feu de bois","subtitle":"Fournées chaudes dès 6h30 avec des farines meunières locales.","ctaLabel":"Voir les pains du jour","ctaUrl":"#catalogue"} /-->
<!-- wp:localcommerce/business-presentation {"heading":"Notre savoir-faire artisanal","body":"Pétrissage lent, fermentation longue de 24 heures et farines issues de moulins indépendants."} /-->
<!-- wp:localcommerce/product-grid {"columns":3,"title":"Fournées et viennoiseries du jour"} /-->
<!-- wp:localcommerce/anti-waste {"title":"Paniers anti-gaspillage de fin de journée"} /-->
<!-- wp:localcommerce/opening-hours /-->
</div>
<!-- /wp:group -->',
			)
		);

		register_block_pattern(
			'localcommerce/boucherie-accueil',
			array(
				'title'       => __( 'Boucherie — Vitrine terroir et provenance', 'localcommerce-manager' ),
				'categories'  => array( 'lc-boucherie' ),
				'description' => __( 'Présentation de l’artisan boucher, catalogue des viandes, traçabilité et lots anti-gaspillage.', 'localcommerce-manager' ),
				'content'     => '<!-- wp:group {"templateLock":"contentOnly","layout":{"type":"constrained"}} -->
<div class="wp-block-group">
<!-- wp:localcommerce/hero-banner {"title":"Viandes d’origine fermière et découpe traditionnelle","subtitle":"Sélection directe auprès d’éleveurs engagés, maturation sur l’os.","ctaLabel":"Découvrir nos pièces","ctaUrl":"#catalogue"} /-->
<!-- wp:localcommerce/text-image {"heading":"Traçabilité & provenance garantie","body":"Chaque pièce est travaillée au couteau dans notre atelier avec traçabilité complète."} /-->
<!-- wp:localcommerce/product-catalog /-->
<!-- wp:localcommerce/promotions /-->
<!-- wp:localcommerce/anti-waste {"title":"Colis et lots anti-gaspillage du soir"} /-->
<!-- wp:localcommerce/contact-details /-->
</div>
<!-- /wp:group -->',
			)
		);

		register_block_pattern(
			'localcommerce/fleuriste-accueil',
			array(
				'title'       => __( 'Fleuriste — Atelier floral de saison', 'localcommerce-manager' ),
				'categories'  => array( 'lc-fleuriste' ),
				'content'     => '<!-- wp:group {"templateLock":"contentOnly","layout":{"type":"constrained"}} -->
<div class="wp-block-group">
<!-- wp:localcommerce/hero-banner {"title":"Compositions florales de saison et fleurs françaises","subtitle":"Bouquets sur mesure, abonnements et créations durables.","ctaLabel":"Commander un bouquet","ctaUrl":"#contact"} /-->
<!-- wp:localcommerce/photo-gallery /-->
<!-- wp:localcommerce/services /-->
<!-- wp:localcommerce/anti-waste {"title":"Bottes fleuries à prix doux"} /-->
</div>
<!-- /wp:group -->',
			)
		);
	}
}
