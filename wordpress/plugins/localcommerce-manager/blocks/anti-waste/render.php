<?php
/**
 * Rendu dynamique du bloc Offres anti-gaspillage.
 *
 * @var array $attributes Attributs du bloc.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$title  = ! empty( $attributes['title'] ) ? $attributes['title'] : __( 'Paniers anti-gaspillage du jour', 'localcommerce-manager' );
$offers = LocalCommerce_Promotions_Waste::get_offers( 'anti_waste' );
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'lc-anti-waste-section' ) ); ?>>
	<h2><?php echo esc_html( $title ); ?></h2>
	<?php if ( empty( $offers ) ) : ?>
		<p><?php echo esc_html__( 'Aucune offre anti-gaspillage disponible pour le moment.', 'localcommerce-manager' ); ?></p>
	<?php else : ?>
		<div class="lc-offers-grid">
			<?php foreach ( $offers as $offer ) : ?>
				<article class="lc-offer-card">
					<h3><?php echo esc_html( $offer['title'] ); ?></h3>
					<p>
						<del><?php echo esc_html( number_format_i18n( (float) $offer['initial_price'], 2 ) ); ?> €</del>
						<strong><?php echo esc_html( number_format_i18n( (float) $offer['reduced_price'], 2 ) ); ?> €</strong>
					</p>
					<p><?php echo esc_html( sprintf( __( 'Quantité disponible : %d', 'localcommerce-manager' ), (int) $offer['quantity_available'] ) ); ?></p>
				</article>
			<?php endforeach; ?>
		</div>
	<?php endif; ?>
</section>
