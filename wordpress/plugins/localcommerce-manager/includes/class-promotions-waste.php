<?php
/**
 * Module transverse : Promotions, Offres Anti-gaspillage et Suivi des Pertes.
 *
 * Utilise des tables dédiées avec requêtes préparées ($wpdb->prepare) et
 * vérification stricte des droits et nonces.
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_Promotions_Waste {

	/**
	 * Initialise les hooks.
	 */
	public static function init() {
		add_action( 'admin_post_lc_save_offer', array( __CLASS__, 'handle_save_offer' ) );
		add_action( 'admin_post_lc_log_waste', array( __CLASS__, 'handle_log_waste' ) );
	}

	/**
	 * Crée ou met à jour les tables SQL via dbDelta.
	 */
	public static function install_tables() {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';

		$charset_collate = $wpdb->get_charset_collate();
		$offers_table    = $wpdb->prefix . 'lc_offers';
		$waste_table     = $wpdb->prefix . 'lc_waste_logs';

		$sql_offers = "CREATE TABLE {$offers_table} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			product_id bigint(20) unsigned NOT NULL DEFAULT 0,
			title varchar(190) NOT NULL,
			offer_kind varchar(40) NOT NULL DEFAULT 'promotion',
			promo_type varchar(60) NOT NULL DEFAULT 'remise_directe',
			anti_waste_type varchar(60) NOT NULL DEFAULT '',
			initial_price decimal(10,2) NOT NULL DEFAULT 0.00,
			reduced_price decimal(10,2) NOT NULL DEFAULT 0.00,
			quantity_available int(11) NOT NULL DEFAULT 1,
			quantity_reserved int(11) NOT NULL DEFAULT 0,
			allow_reservation tinyint(1) NOT NULL DEFAULT 1,
			availability_status varchar(30) NOT NULL DEFAULT 'available',
			starts_at datetime NOT NULL,
			ends_at datetime NOT NULL,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY offer_kind (offer_kind),
			KEY availability_status (availability_status)
		) {$charset_collate};";

		$sql_waste = "CREATE TABLE {$waste_table} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			product_id bigint(20) unsigned NOT NULL DEFAULT 0,
			product_name varchar(190) NOT NULL,
			category_name varchar(120) NOT NULL DEFAULT '',
			quantity_lost decimal(10,2) NOT NULL DEFAULT 0.00,
			unit_cost decimal(10,2) NOT NULL DEFAULT 0.00,
			loss_value decimal(10,2) NOT NULL DEFAULT 0.00,
			reason varchar(40) NOT NULL DEFAULT 'invendu',
			declared_date date NOT NULL,
			recovered_quantity decimal(10,2) NOT NULL DEFAULT 0.00,
			recovered_revenue decimal(10,2) NOT NULL DEFAULT 0.00,
			stock_reliability_confirmed tinyint(1) NOT NULL DEFAULT 0,
			notes text NOT NULL,
			created_by bigint(20) unsigned NOT NULL DEFAULT 0,
			created_at datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
			PRIMARY KEY  (id),
			KEY reason (reason),
			KEY declared_date (declared_date)
		) {$charset_collate};";

		dbDelta( $sql_offers );
		dbDelta( $sql_waste );
	}

	/**
	 * Récupère les offres actives (promotions ou anti-gaspillage).
	 *
	 * @param string $kind 'promotion' | 'anti_waste' | ''.
	 * @return array
	 */
	public static function get_offers( $kind = '' ) {
		global $wpdb;
		$table = $wpdb->prefix . 'lc_offers';

		if ( '' !== $kind ) {
			return $wpdb->get_results(
				$wpdb->prepare(
					"SELECT * FROM {$table} WHERE offer_kind = %s ORDER BY ends_at ASC",
					sanitize_key( $kind )
				),
				ARRAY_A
			);
		}

		return $wpdb->get_results( "SELECT * FROM {$table} ORDER BY created_at DESC", ARRAY_A );
	}

	/**
	 * Récupère les déclarations de pertes et les agrégats financiers.
	 *
	 * Remarque méthodologique : le système consolide uniquement les quantités
	 * déclarées par le commerçant ; il ne prétend pas inférer des pertes réelles
	 * automatiques sans inventaire de stock fiable.
	 *
	 * @return array
	 */
	public static function get_waste_summary() {
		global $wpdb;
		$table = $wpdb->prefix . 'lc_waste_logs';

		$rows = $wpdb->get_results( "SELECT * FROM {$table} ORDER BY declared_date DESC, id DESC LIMIT 100", ARRAY_A );

		$totals = $wpdb->get_row(
			"SELECT
				COALESCE(SUM(loss_value), 0) AS total_loss_value,
				COALESCE(SUM(recovered_revenue), 0) AS total_recovered_revenue,
				COALESCE(SUM(quantity_lost), 0) AS total_quantity_lost,
				COALESCE(SUM(recovered_quantity), 0) AS total_recovered_quantity
			FROM {$table}",
			ARRAY_A
		);

		return array(
			'entries' => is_array( $rows ) ? $rows : array(),
			'totals'  => is_array( $totals ) ? $totals : array(),
		);
	}

	/**
	 * Enregistre une nouvelle promotion ou offre anti-gaspillage avec nonce & droits.
	 */
	public static function handle_save_offer() {
		if ( ! current_user_can( 'lc_manage_promotions' ) ) {
			wp_die( esc_html__( 'Permissions insuffisantes.', 'localcommerce-manager' ), 403 );
		}
		check_admin_referer( 'lc_save_offer_nonce', 'lc_nonce' );

		global $wpdb;
		$table = $wpdb->prefix . 'lc_offers';

		$initial_price = isset( $_POST['initial_price'] ) ? max( 0, (float) wp_unslash( $_POST['initial_price'] ) ) : 0;
		$reduced_price = isset( $_POST['reduced_price'] ) ? max( 0, (float) wp_unslash( $_POST['reduced_price'] ) ) : 0;

		$wpdb->insert(
			$table,
			array(
				'product_id'          => isset( $_POST['product_id'] ) ? absint( $_POST['product_id'] ) : 0,
				'title'               => isset( $_POST['title'] ) ? sanitize_text_field( wp_unslash( $_POST['title'] ) ) : '',
				'offer_kind'          => isset( $_POST['offer_kind'] ) ? sanitize_key( wp_unslash( $_POST['offer_kind'] ) ) : 'promotion',
				'promo_type'          => isset( $_POST['promo_type'] ) ? sanitize_key( wp_unslash( $_POST['promo_type'] ) ) : 'remise_directe',
				'anti_waste_type'     => isset( $_POST['anti_waste_type'] ) ? sanitize_key( wp_unslash( $_POST['anti_waste_type'] ) ) : '',
				'initial_price'       => $initial_price,
				'reduced_price'       => min( $initial_price, $reduced_price ),
				'quantity_available'  => isset( $_POST['quantity_available'] ) ? max( 0, absint( $_POST['quantity_available'] ) ) : 1,
				'allow_reservation'   => ! empty( $_POST['allow_reservation'] ) ? 1 : 0,
				'availability_status' => isset( $_POST['availability_status'] ) ? sanitize_key( wp_unslash( $_POST['availability_status'] ) ) : 'available',
				'starts_at'           => isset( $_POST['starts_at'] ) ? sanitize_text_field( wp_unslash( $_POST['starts_at'] ) ) : current_time( 'mysql' ),
				'ends_at'             => isset( $_POST['ends_at'] ) ? sanitize_text_field( wp_unslash( $_POST['ends_at'] ) ) : current_time( 'mysql' ),
			),
			array( '%d', '%s', '%s', '%s', '%s', '%f', '%f', '%d', '%d', '%s', '%s', '%s' )
		);

		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'admin.php?page=localcommerce-promotions' ) );
		exit;
	}

	/**
	 * Enregistre une déclaration de perte / invendu valorisé.
	 */
	public static function handle_log_waste() {
		if ( ! current_user_can( 'lc_manage_waste' ) ) {
			wp_die( esc_html__( 'Permissions insuffisantes.', 'localcommerce-manager' ), 403 );
		}
		check_admin_referer( 'lc_log_waste_nonce', 'lc_nonce' );

		global $wpdb;
		$table = $wpdb->prefix . 'lc_waste_logs';

		$qty       = isset( $_POST['quantity_lost'] ) ? max( 0, (float) wp_unslash( $_POST['quantity_lost'] ) ) : 0;
		$unit_cost = isset( $_POST['unit_cost'] ) ? max( 0, (float) wp_unslash( $_POST['unit_cost'] ) ) : 0;
		$reason    = isset( $_POST['reason'] ) ? sanitize_key( wp_unslash( $_POST['reason'] ) ) : 'invendu';
		$allowed_reasons = array( 'invendu', 'peremption', 'casse', 'deterioration' );

		if ( ! in_array( $reason, $allowed_reasons, true ) ) {
			$reason = 'invendu';
		}

		$wpdb->insert(
			$table,
			array(
				'product_id'                  => isset( $_POST['product_id'] ) ? absint( $_POST['product_id'] ) : 0,
				'product_name'                => isset( $_POST['product_name'] ) ? sanitize_text_field( wp_unslash( $_POST['product_name'] ) ) : '',
				'category_name'               => isset( $_POST['category_name'] ) ? sanitize_text_field( wp_unslash( $_POST['category_name'] ) ) : '',
				'quantity_lost'               => $qty,
				'unit_cost'                   => $unit_cost,
				'loss_value'                  => round( $qty * $unit_cost, 2 ),
				'reason'                      => $reason,
				'declared_date'               => isset( $_POST['declared_date'] ) ? sanitize_text_field( wp_unslash( $_POST['declared_date'] ) ) : current_time( 'Y-m-d' ),
				'recovered_quantity'          => isset( $_POST['recovered_quantity'] ) ? max( 0, (float) wp_unslash( $_POST['recovered_quantity'] ) ) : 0,
				'recovered_revenue'           => isset( $_POST['recovered_revenue'] ) ? max( 0, (float) wp_unslash( $_POST['recovered_revenue'] ) ) : 0,
				'stock_reliability_confirmed' => ! empty( $_POST['stock_reliability_confirmed'] ) ? 1 : 0,
				'notes'                       => isset( $_POST['notes'] ) ? sanitize_textarea_field( wp_unslash( $_POST['notes'] ) ) : '',
				'created_by'                  => get_current_user_id(),
			),
			array( '%d', '%s', '%s', '%f', '%f', '%f', '%s', '%s', '%f', '%f', '%d', '%s', '%d' )
		);

		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url( 'admin.php?page=localcommerce-pertes' ) );
		exit;
	}
}
