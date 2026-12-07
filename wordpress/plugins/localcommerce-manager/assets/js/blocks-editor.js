/**
 * Enregistrement natif des blocs Gutenberg LocalCommerce via les packages @wordpress/*.
 * Aucun constructeur propriétaire tiers utilisé.
 */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { useBlockProps, RichText, InspectorControls } = wp.blockEditor;
	const { PanelBody, TextControl, RangeControl } = wp.components;
	const { __ } = wp.i18n;

	const registerSimpleEditableBlock = ( slug, title, icon, defaultTitle ) => {
		registerBlockType( 'localcommerce/' + slug, {
			apiVersion: 3,
			title,
			icon,
			category: 'localcommerce',
			supports: {
				html: false,
				lock: true,
			},
			attributes: {
				title: { type: 'string', default: defaultTitle },
				body: { type: 'string', default: '' },
				ctaLabel: { type: 'string', default: '' },
				ctaUrl: { type: 'string', default: '#' },
			},
			edit: function ( props ) {
				const blockProps = useBlockProps( { className: 'lc-editor-block lc-editor-' + slug } );
				const { attributes, setAttributes } = props;

				return el(
					Fragment,
					null,
					el(
						InspectorControls,
						null,
						el(
							PanelBody,
							{ title: __( 'Paramètres du bloc', 'localcommerce-manager' ) },
							el( TextControl, {
								label: __( 'Lien du bouton (URL)', 'localcommerce-manager' ),
								value: attributes.ctaUrl,
								onChange: ( val ) => setAttributes( { ctaUrl: val } ),
							} )
						)
					),
					el(
						'div',
						blockProps,
						el( RichText, {
							tagName: 'h2',
							value: attributes.title,
							onChange: ( val ) => setAttributes( { title: val } ),
							placeholder: __( 'Saisir le titre…', 'localcommerce-manager' ),
						} ),
						el( RichText, {
							tagName: 'p',
							value: attributes.body,
							onChange: ( val ) => setAttributes( { body: val } ),
							placeholder: __( 'Saisir le texte de présentation…', 'localcommerce-manager' ),
						} )
					)
				);
			},
			save: function () {
				return null; // Rendu dynamique côté serveur PHP.
			},
		} );
	};

	registerSimpleEditableBlock( 'hero-banner', __( 'Bannière principale', 'localcommerce-manager' ), 'cover-image', __( 'Bienvenue dans notre commerce', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'business-presentation', __( 'Présentation du commerce', 'localcommerce-manager' ), 'store', __( 'Notre histoire & savoir-faire', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'text-image', __( 'Texte et image', 'localcommerce-manager' ), 'align-pull-left', __( 'À découvrir en boutique', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'photo-gallery', __( 'Galerie photographique', 'localcommerce-manager' ), 'format-gallery', __( 'Galerie de nos réalisations', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'product-catalog', __( 'Catalogue de produits', 'localcommerce-manager' ), 'products', __( 'Notre catalogue', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'product-grid', __( 'Grille de produits', 'localcommerce-manager' ), 'grid-view', __( 'Sélection du jour', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'product-card', __( 'Fiche produit', 'localcommerce-manager' ), 'tag', __( 'Produit phare', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'categories', __( 'Catégories', 'localcommerce-manager' ), 'category', __( 'Nos rayons', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'opening-hours', __( 'Horaires d’ouverture', 'localcommerce-manager' ), 'clock', __( 'Horaires', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'contact-details', __( 'Coordonnées', 'localcommerce-manager' ), 'location', __( 'Nous trouver', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'location-map', __( 'Carte et localisation', 'localcommerce-manager' ), 'location-alt', __( 'Plan d’accès', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'call-button', __( 'Bouton d’appel', 'localcommerce-manager' ), 'phone', __( 'Appeler le magasin', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'whatsapp-button', __( 'Bouton WhatsApp', 'localcommerce-manager' ), 'format-chat', __( 'Écrire sur WhatsApp', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'contact-form', __( 'Formulaire de contact', 'localcommerce-manager' ), 'email', __( 'Envoyer une demande', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'customer-reviews', __( 'Avis clients', 'localcommerce-manager' ), 'star-filled', __( 'Avis de nos clients', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'services', __( 'Services', 'localcommerce-manager' ), 'hammer', __( 'Nos services en boutique', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'news', __( 'Actualités', 'localcommerce-manager' ), 'megaphone', __( 'Actualités du commerce', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'promotions', __( 'Promotions', 'localcommerce-manager' ), 'tickets-alt', __( 'Promotions en cours', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'anti-waste', __( 'Offres anti-gaspillage', 'localcommerce-manager' ), 'palmtree', __( 'Paniers anti-gaspillage', 'localcommerce-manager' ) );
	registerSimpleEditableBlock( 'site-footer', __( 'Pied de page', 'localcommerce-manager' ), 'editor-insertmore', __( 'Pied de page commerce', 'localcommerce-manager' ) );
} )( window.wp );
