<?php
/**
 * Endpoints REST API sécurisés sous localcommerce/v1.
 *
 * @package LocalCommerce_Manager
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class LocalCommerce_REST_API {

	const NAMESPACE = 'localcommerce/v1';

	/**
	 * Enregistre les routes REST.
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'register_routes' ) );
	}

	/**
	 * Déclaration des routes avec vérification des permissions.
	 */
	public static function register_routes() {
		register_rest_route(
			self::NAMESPACE,
			'/offers',
			array(
				'methods'             => 'GET',
				'callback'            => array( __CLASS__, 'get_offers' ),
				'permission_callback' => '__return_true',
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/waste-summary',
			array(
				'methods'             => 'GET',
				'callback'            => array( __CLASS__, 'get_waste_summary' ),
				'permission_callback' => static function () {
					return current_user_can( 'lc_manage_waste' ) || current_user_can( 'manage_options' );
				},
			)
		);

		register_rest_route(
			self::NAMESPACE,
			'/inquiries',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'create_inquiry' ),
				'permission_callback' => '__return_true',
			)
		);
	}

	/**
	 * Retourne les offres publiques.
	 */
	public static function get_offers( WP_REST_Request $request ) {
		$kind = sanitize_key( (string) $request->get_param( 'kind' ) );
		return rest_ensure_response( LocalCommerce_Promotions_Waste::get_offers( $kind ) );
	}

	/**
	 * Retourne les pertes et montants valorisés.
	 */
	public static function get_waste_summary() {
		return rest_ensure_response( LocalCommerce_Promotions_Waste::get_waste_summary() );
	}

	/**
	 * Enregistre une demande client depuis le bloc formulaire de contact.
	 */
	public static function create_inquiry( WP_REST_Request $request ) {
		$nonce = $request->get_header( 'X-WP-Nonce' );
		if ( ! $nonce || ! wp_verify_nonce( $nonce, 'wp_rest' ) ) {
			return new WP_Error( 'invalid_nonce', __( 'Jeton de sécurité invalide.', 'localcommerce-manager' ), array( 'status' => 403 ) );
		}

		$name    = sanitize_text_field( (string) $request->get_param( 'name' ) );
		$email   = sanitize_email( (string) $request->get_param( 'email' ) );
		$message = sanitize_textarea_field( (string) $request->get_param( 'message' ) );

		if ( '' === $name || ! is_email( $email ) || '' === $message ) {
			return new WP_Error( 'invalid_input', __( 'Champs obligatoires incomplets.', 'localcommerce-manager' ), array( 'status' => 400 ) );
		}

		$post_id = wp_insert_post(
			array(
				'post_type'    => 'lc_inquiry',
				'post_title'   => sprintf( '%s (%s)', $name, $email ),
				'post_content' => $message,
				'post_status'  => 'private',
			)
		);

		return rest_ensure_response(
			array(
				'id'      => $post_id,
				'status'  => 'received',
			)
		);
	}
}
