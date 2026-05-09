# Cartographie DB ? App (Miam-Yum)

## Tables principales ? Services

- `profiles` ? `src/services/user.ts` (profil), `src/services/auth.ts` (session), `src/store/authStore.ts` (cache local)
- `user_settings` ? `src/services/user.ts` (préférences: langue/thème)
- `notification_prefs` ? `src/services/user.ts` (opt-in marketing + push)
- `addresses` ? `src/services/user.ts` (CRUD adresses)
- `restaurants` ? `src/services/restaurants.ts` (listing + détail + recherche)
- `dishes` ? `src/services/restaurants.ts` (menu + détail plat)
- `cart_items` ? `src/services/cart.ts` (panier)
- `orders` ? `src/services/orders.ts` (historique + détail + tracking)
- `order_items` ? `src/services/orders.ts` (lignes de commande)
- `order_timeline_events` ? `src/services/orders.ts` (tracking)
- `payment_methods` ? `src/services/payments.ts` (moyens de paiement)
- `favorite_restaurants` ? `src/services/favorites.ts` (favoris restaurants)
- `favorite_dishes` ? `src/services/favorites.ts` (favoris plats)
- `wallet_balance` (view) ? `src/services/wallet.ts` (solde)
- `wallet_transactions` ? `src/services/wallet.ts` (recharge/transfer/demande)
- `notifications` ? `src/services/support.ts` (à brancher si besoin)

## Pages ? Services

- `/` (Home) ? `restaurants.fetchRestaurants`, `favorites.fetchFavorites`
- `/explore` ? `restaurants.fetchRestaurants`, `restaurants.fetchCategories`
- `/search` ? `restaurants.fetchRestaurants` (query + tag)
- `/restaurants/[slug]` ? `restaurants.fetchRestaurantBySlug`
- `/restaurants/[slug]/menu` ? `restaurants.fetchRestaurantMenu`
- `/restaurants/[slug]/dish/[id]` ? `restaurants.fetchDishById`
- `/cart` ? `cart.fetchCart`, `cart.updateCart`, `cart.clearCart`
- `/checkout/*` ? `orders.createOrder`, `payments.fetchPaymentMethods`, `payments.createPaymentIntent`
- `/orders` ? `orders.fetchOrders`
- `/orders/[id]` ? `orders.fetchOrderById`
- `/orders/[id]/tracking` ? `orders.fetchOrderTracking`
- `/orders/[id]/rate` ? `orders.rateOrder`
- `/favorites` ? `favorites.fetchFavorites`, `favorites.addFavorite`, `favorites.removeFavorite`
- `/profile` ? `user.fetchMe`, `user.updateMe`
- `/profile/addresses` ? `user.fetchAddresses`, `user.addAddress`, `user.deleteAddress`
- `/profile/payment-methods` ? `payments.fetchPaymentMethods`, `payments.addPaymentMethod`
- `/profile/settings` ? `user.updatePreferences`
- `/profile/wallet` ? `wallet.fetchWallet`, `wallet.transferWallet`, `wallet.requestWallet`

## Services ? Stores

- `cartStore` ? `cart.fetchCart`, `cart.updateCart`, `cart.clearCart`
- `ordersStore` ? `orders.fetchOrders`, `orders.createOrder`, `orders.fetchOrderTracking`, `orders.rateOrder`
- `favoritesStore` ? `favorites.fetchFavorites`, `favorites.addFavorite`, `favorites.removeFavorite`
- `userStore` ? `user.fetchMe`, `user.updateMe`, `user.fetchAddresses`, `user.updatePreferences`

## Fonctions DB utilisées

- `generate_slug(input text)`
- `get_unread_notification_count(p_user_id uuid)`
