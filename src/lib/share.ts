import { Share } from 'react-native';
import { getListingPriceUsd } from './price';

export const LISTING_SHARE_BASE_URL = 'https://congologement.com/annonce.php?id=';

/**
 * The only listing fields allowed in shared text. Seller details
 * (contact_name, contact_phone) are deliberately not part of this type,
 * so they can never be included in a share message.
 */
export type ShareableListing = {
  id: string;
  titre: string;
  category?: string;
  prix_usd?: number | null;
  price_per_night_usd?: number | null;
};

export function getListingShareUrl(listingId: string): string {
  return `${LISTING_SHARE_BASE_URL}${encodeURIComponent(listingId)}`;
}

export function buildListingShareMessage(
  listing: ShareableListing,
  formatPrice: (value: number) => string,
): string {
  return `${listing.titre} - ${formatPrice(getListingPriceUsd(listing))}\n${getListingShareUrl(listing.id)}`;
}

/** Opens the native share sheet with the listing title, price and link only. */
export async function shareListing(
  listing: ShareableListing,
  formatPrice: (value: number) => string,
): Promise<void> {
  const { id, titre, category, prix_usd, price_per_night_usd } = listing;
  const message = buildListingShareMessage({ id, titre, category, prix_usd, price_per_night_usd }, formatPrice);
  await Share.share({ message, title: titre });
}
