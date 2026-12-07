import {
  BlockDefinition,
  BlockLockMode,
  ColumnCell,
  EditorBlock,
  PageRevision,
  SitePage,
  UserRole,
} from '../types/localcommerce';

export const BUSINESS_BLOCK_DEFINITIONS: BlockDefinition[] = [
  {
    type: 'hero-banner',
    title: 'Bannière principale',
    description: 'Accroche principale, image vitrine et bouton d’action.',
    category: 'vitrine',
    isDynamic: false,
    defaultAttributes: {
      title: 'Votre savoir-faire local au cœur du quartier',
      subtitle: 'Produits frais et préparations artisanales chaque jour.',
      ctaLabel: 'Découvrir nos produits',
      ctaUrl: '#catalogue',
    },
  },
  {
    type: 'business-presentation',
    title: 'Présentation du commerce',
    description: 'Histoire du commerce, valeurs et engagements qualité.',
    category: 'vitrine',
    isDynamic: false,
    defaultAttributes: {
      title: 'Notre histoire artisanale',
      body: 'Depuis plus de 15 ans, nous sélectionnons des matières premières locales et travaillons dans le respect des saisons.',
    },
  },
  {
    type: 'text-image',
    title: 'Texte et image',
    description: 'Bloc éditorial deux colonnes avec photographie et bouton.',
    category: 'vitrine',
    isDynamic: false,
    defaultAttributes: {
      title: 'Une sélection rigoureuse',
      body: 'Chaque produit est choisi directement auprès de producteurs partenaires.',
      ctaLabel: 'En savoir plus',
      ctaUrl: '#contact',
    },
  },
  {
    type: 'photo-gallery',
    title: 'Galerie photographique',
    description: 'Mise en valeur visuelle de vos créations et de votre boutique.',
    category: 'vitrine',
    isDynamic: false,
    defaultAttributes: {
      title: 'En images dans notre boutique',
      galleryImages: [],
    },
  },
  {
    type: 'columns',
    title: 'Colonnes modulables',
    description: 'Disposition multi-colonnes avec ajout et suppression dynamique.',
    category: 'structure',
    isDynamic: false,
    defaultAttributes: {
      title: 'Nos engagements quotidiens',
      columns: [
        {
          id: 'col-1',
          heading: 'Circuit court',
          text: 'Approvisionnement direct auprès d’artisans et producteurs régionaux.',
        },
        {
          id: 'col-2',
          heading: 'Fait maison',
          text: 'Préparation quotidienne sur place sans conservateurs superflus.',
        },
      ],
    },
  },
  {
    type: 'product-catalog',
    title: 'Catalogue de produits',
    description: 'Liste dynamique alimentée automatiquement par votre catalogue.',
    category: 'catalogue',
    isDynamic: true,
    defaultAttributes: {
      title: 'Catalogue complet',
      limit: 6,
    },
  },
  {
    type: 'product-grid',
    title: 'Grille de produits',
    description: 'Sélection visuelle des produits phares du moment.',
    category: 'catalogue',
    isDynamic: true,
    defaultAttributes: {
      title: 'Sélection du jour',
      limit: 3,
    },
  },
  {
    type: 'product-card',
    title: 'Fiche produit',
    description: 'Mise en avant détaillée d’un produit spécifique du catalogue.',
    category: 'catalogue',
    isDynamic: true,
    defaultAttributes: {
      title: 'Coup de cœur de la semaine',
    },
  },
  {
    type: 'categories',
    title: 'Catégories',
    description: 'Navigation visuelle vers les rayons de la boutique.',
    category: 'catalogue',
    isDynamic: true,
    defaultAttributes: {
      title: 'Nos rayons',
    },
  },
  {
    type: 'promotions',
    title: 'Promotions',
    description: 'Affichage dynamique des offres promotionnelles actives.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      title: 'Offres et promotions en cours',
    },
  },
  {
    type: 'anti-waste',
    title: 'Offres anti-gaspillage',
    description: 'Paniers et lots anti-gaspillage disponibles avec réservation.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      title: 'Paniers anti-gaspillage du jour',
    },
  },
  {
    type: 'opening-hours',
    title: 'Horaires d’ouverture',
    description: 'Synchronisé automatiquement via Block Bindings avec vos paramètres.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      title: 'Horaires d’ouverture',
    },
  },
  {
    type: 'contact-details',
    title: 'Coordonnées',
    description: 'Adresse, téléphone et email synchronisés automatiquement.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      title: 'Coordonnées de la boutique',
    },
  },
  {
    type: 'location-map',
    title: 'Carte et localisation',
    description: 'Plan d’accès et repères de quartier pour venir en boutique.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      title: 'Nous trouver facilement',
    },
  },
  {
    type: 'call-button',
    title: 'Bouton d’appel',
    description: 'Appel téléphonique direct en un clic sur mobile.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      ctaLabel: 'Appeler la boutique',
    },
  },
  {
    type: 'whatsapp-button',
    title: 'Bouton WhatsApp',
    description: 'Prise de commande ou renseignement rapide via WhatsApp.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      ctaLabel: 'Commander sur WhatsApp',
    },
  },
  {
    type: 'contact-form',
    title: 'Formulaire de contact',
    description: 'Enregistre les demandes directement dans Demandes clients.',
    category: 'commerce',
    isDynamic: true,
    defaultAttributes: {
      title: 'Une commande spéciale ou une question ?',
      ctaLabel: 'Envoyer la demande',
    },
  },
  {
    type: 'customer-reviews',
    title: 'Avis clients',
    description: 'Retours vérifiés des clients de proximité.',
    category: 'vitrine',
    isDynamic: false,
    defaultAttributes: {
      title: 'Ce que disent nos clients',
      items: [
        {
          id: 'rev-1',
          title: 'Claire M. — Cliente régulière',
          detail: 'Accueil toujours souriant et produits d’une fraîcheur irréprochable.',
        },
        {
          id: 'rev-2',
          title: 'Thomas L. — Habitant du quartier',
          detail: 'Les paniers anti-gaspillage du soir sont une excellente initiative.',
        },
      ],
    },
  },
  {
    type: 'services',
    title: 'Services',
    description: 'Prestations sur mesure, commandes, livraison locale ou click & collect.',
    category: 'vitrine',
    isDynamic: false,
    defaultAttributes: {
      title: 'Nos services en boutique',
      items: [
        {
          id: 'srv-1',
          title: 'Retrait express en boutique',
          detail: 'Préparation de votre commande sous 2 heures aux heures d’ouverture.',
        },
        {
          id: 'srv-2',
          title: 'Commandes événements',
          detail: 'Devis personnalisé pour réceptions, repas de famille et entreprises locales.',
        },
      ],
    },
  },
  {
    type: 'news',
    title: 'Actualités',
    description: 'Nouveautés saisonnières et événements de la boutique.',
    category: 'vitrine',
    isDynamic: false,
    defaultAttributes: {
      title: 'Actualités du moment',
      items: [
        {
          id: 'news-1',
          title: 'Arrivage de saison cette semaine',
          detail: 'Découvrez nos nouvelles références disponibles dès vendredi matin.',
        },
      ],
    },
  },
  {
    type: 'site-footer',
    title: 'Pied de page',
    description: 'Pied de page complet synchronisé avec les informations légales et horaires.',
    category: 'structure',
    isDynamic: true,
    defaultAttributes: {
      title: 'Informations pratiques',
    },
  },
];

let uidCounter = 100;
export function generateId(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

/**
 * Vérifie si l'utilisateur peut modifier la structure d'un bloc
 * (suppression, déverrouillage, modification d'ordre structurel).
 */
export function canModifyBlockStructure(role: UserRole, block: EditorBlock): boolean {
  if (role === 'admin') {
    return true;
  }
  return block.lockMode === 'unlocked';
}

/**
 * Déplace un bloc d'un index source vers un index cible (glisser-déposer ou flèches).
 */
export function reorderBlocks(
  blocks: EditorBlock[],
  fromIndex: number,
  toIndex: number
): EditorBlock[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= blocks.length ||
    toIndex >= blocks.length ||
    fromIndex === toIndex
  ) {
    return blocks;
  }
  const next = [...blocks];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/**
 * Ajoute un bloc à la fin ou après un index donné.
 */
export function insertBlock(
  blocks: EditorBlock[],
  definition: BlockDefinition,
  lockMode: BlockLockMode = 'contentOnly',
  insertAtIndex?: number
): { blocks: EditorBlock[]; insertedId: string } {
  const newBlock: EditorBlock = {
    id: generateId('blk'),
    type: definition.type,
    label: definition.title,
    lockMode,
    attributes: structuredClone(definition.defaultAttributes),
  };

  const next = [...blocks];
  if (typeof insertAtIndex === 'number' && insertAtIndex >= 0 && insertAtIndex <= next.length) {
    next.splice(insertAtIndex, 0, newBlock);
  } else {
    next.push(newBlock);
  }

  return { blocks: next, insertedId: newBlock.id };
}

/**
 * Ajoute une colonne dans un bloc de type colonnes.
 */
export function addColumnToBlock(block: EditorBlock): EditorBlock {
  if (block.type !== 'columns') return block;
  const currentCols = block.attributes.columns ?? [];
  if (currentCols.length >= 4) return block;

  const newCol: ColumnCell = {
    id: generateId('col'),
    heading: `Colonne ${currentCols.length + 1}`,
    text: 'Décrivez votre point fort ou service ici.',
  };

  return {
    ...block,
    attributes: {
      ...block.attributes,
      columns: [...currentCols, newCol],
    },
  };
}

/**
 * Supprime une colonne dans un bloc de type colonnes (minimum 1 conservée).
 */
export function removeColumnFromBlock(block: EditorBlock, columnId: string): EditorBlock {
  if (block.type !== 'columns') return block;
  const currentCols = block.attributes.columns ?? [];
  if (currentCols.length <= 1) return block;

  return {
    ...block,
    attributes: {
      ...block.attributes,
      columns: currentCols.filter((c) => c.id !== columnId),
    },
  };
}

/**
 * Enregistre une révision horodatée sur la page.
 */
export function createPageRevision(
  page: SitePage,
  author: string,
  summary: string
): PageRevision {
  return {
    id: generateId('rev'),
    timestamp: new Date().toISOString(),
    author,
    summary,
    blocks: structuredClone(page.blocks),
  };
}

/**
 * Sérialise les blocs de la page au format natif des commentaires Gutenberg WordPress.
 */
export function serializeBlocksToGutenbergMarkup(blocks: EditorBlock[]): string {
  return blocks
    .map((block) => {
      const attrs: Record<string, unknown> = {};
      if (block.lockMode === 'contentOnly') {
        attrs.templateLock = 'contentOnly';
      }
      if (block.attributes.title) attrs.title = block.attributes.title;
      if (block.attributes.subtitle) attrs.subtitle = block.attributes.subtitle;
      if (block.attributes.body) attrs.body = block.attributes.body;
      if (block.attributes.ctaLabel) attrs.ctaLabel = block.attributes.ctaLabel;
      if (block.attributes.ctaUrl) attrs.ctaUrl = block.attributes.ctaUrl;
      if (block.attributes.imageUrl) attrs.imageUrl = block.attributes.imageUrl;
      if (block.attributes.limit) attrs.limit = block.attributes.limit;

      const blockName =
        block.type === 'columns' ? 'core/columns' : `localcommerce/${block.type}`;
      const jsonAttrs = Object.keys(attrs).length > 0 ? ` ${JSON.stringify(attrs)}` : '';

      return `<!-- wp:${blockName}${jsonAttrs} /-->`;
    })
    .join('\n\n');
}
