<?php
/**
 * Rendu dynamique du bloc Bannière principale.
 *
 * @var array $attributes Attributs du bloc.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$title     = ! empty( $attributes['title'] ) ? $attributes['title'] : get_bloginfo( 'name' );
$subtitle  = ! empty( $attributes['subtitle'] ) ? $attributes['subtitle'] : get_bloginfo( 'description' );
$cta_label = ! empty( $attributes['ctaLabel'] ) ? $attributes['ctaLabel'] : __( 'Découvrir', 'localcommerce-manager' );
$cta_url   = ! empty( $attributes['ctaUrl'] ) ? $attributes['ctaUrl'] : '#catalogue';
$image_url = ! empty( $attributes['imageUrl'] ) ? $attributes['imageUrl'] : '';
?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => 'lc-hero-banner' ) ); ?>>
	<div class="lc-hero-content">
		<h1><?php echo esc_html( $title ); ?></h1>
		<p><?php echo esc_html( $subtitle ); ?></p>
		<a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( $cta_url ); ?>">
			<?php echo esc_html( $cta_label ); ?>
		</a>
	</div>
	<?php if ( $image_url ) : ?>
		<figure class="lc-hero-media">
			<img src="<?php echo esc_url( $image_url ); ?>" alt="<?php echo esc_attr( $title ); ?>" loading="eager" />
		</figure>
	<?php endif; ?>
</section>
