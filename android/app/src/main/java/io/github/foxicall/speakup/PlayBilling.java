package io.github.foxicall.speakup;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;

import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewFeature;
import com.android.billingclient.api.*;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

final class PlayBilling implements PurchasesUpdatedListener {
    private static final String TYPE = BillingClient.ProductType.SUBS;
    private static final String RETRY = "needsVerification";
    private final Activity activity;
    private final SharedPreferences flags;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService network = Executors.newSingleThreadExecutor();
    private final Map<Subscription, String> displayed = new EnumMap<>(Subscription.class);
    private BillingClient client;
    private Request current;
    private boolean awaitingSheet;
    private boolean closed;

    private static final class Request {
        final String id;
        final String action;
        final Subscription plan;
        final JavaScriptReplyProxy reply;
        final long started = SystemClock.elapsedRealtime();

        Request(String id, String action, Subscription plan, JavaScriptReplyProxy reply) {
            this.id = id;
            this.action = action;
            this.plan = plan;
            this.reply = reply;
        }

        void send(String status, Subscription item, String expiry, JSONObject prices) {
            if (reply == null || !WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
            try {
                JSONObject result = new JSONObject().put("id", id).put("status", status);
                if (prices != null) result.put("prices", prices);
                if (item != null && expiry != null) result.put("plan", item.plan).put("expiresAt", expiry);
                reply.postMessage(result.toString());
            } catch (JSONException | IllegalStateException gone) {
                // A new document will restore directly from Google Play.
            }
        }
    }

    PlayBilling(Activity activity) {
        this.activity = activity;
        flags = activity.getSharedPreferences("billing", Context.MODE_PRIVATE);
    }

    void receive(String value, JavaScriptReplyProxy reply) {
        if (closed || value.length() > 300) return;
        try {
            JSONObject input = new JSONObject(value);
            String id = input.getString("id");
            if (!id.matches("[a-zA-Z0-9_-]{1,80}")) return;
            Request req = new Request(id, input.getString("action"),
                Subscription.fromPlan(input.optString("plan")), reply);
            if (req.action.equals("manage")) {
                try {
                    activity.startActivity(new Intent(Intent.ACTION_VIEW,
                        Uri.parse("https://play.google.com/store/account/subscriptions")).setPackage("com.android.vending"));
                    req.send("opened", null, null, null);
                } catch (ActivityNotFoundException unavailable) {
                    req.send("unavailable", null, null, null);
                }
                return;
            }
            if (req.action.equals("catalog") || req.action.equals("restore")
                || (req.action.equals("buy") && req.plan != null && displayed.containsKey(req.plan))) start(req);
            else req.send("error", null, null, null);
        } catch (JSONException ignored) { /* malformed messages cannot start checkout */ }
    }

    void resume() {
        // A parent may have left Play to approve payment, or the process may
        // have been killed. Persist only a retry flag, never a receipt or grant.
        if (flags.getBoolean(RETRY, false) && current == null) {
            start(new Request("", "restore", null, null));
        }
    }

    private void start(Request req) {
        if (current != null || BuildConfig.VERIFIER.isEmpty()) {
            req.send("unavailable", null, null, null);
            return;
        }
        current = req;
        long timeout = req.action.equals("buy") ? 175000 : 29000;
        main.postDelayed(() -> finish(req, "unavailable"), timeout);
        if (client == null) {
            client = BillingClient.newBuilder(activity).setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection().build();
        }
        if (client.isReady()) query(req);
        else client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult result) {
                if (current != req) return;
                if (ok(result)) query(req);
                else finish(req, "unavailable");
            }
            @Override public void onBillingServiceDisconnected() { /* next API call auto-reconnects */ }
        });
    }

    private static boolean ok(BillingResult result) {
        return result.getResponseCode() == BillingResponseCode.OK;
    }

    private void query(Request req) {
        if (req.action.equals("catalog")) preflight(req);
        else owned(req, req.action.equals("buy"));
    }

    private void preflight(Request req) {
        network.execute(() -> {
            boolean ready = PlayVerifier.available();
            main.post(() -> {
                if (current != req) return;
                if (ready) products(req);
                else finish(req, "unavailable");
            });
        });
    }

    private void owned(Request req, boolean mayBuy) {
        QueryPurchasesParams params = QueryPurchasesParams.newBuilder().setProductType(TYPE)
            .includeSuspendedSubscriptions(true).build();
        client.queryPurchasesAsync(params, (result, purchases) -> {
            if (current != req) return;
            if (!ok(result)) finish(req, "unavailable");
            else if (purchases.isEmpty() && mayBuy) preflight(req);
            else if (purchases.isEmpty()) finish(req, "inactive");
            else verify(req, purchases);
        });
    }

    private void products(Request req) {
        List<QueryProductDetailsParams.Product> ids = new ArrayList<>();
        for (Subscription plan : Subscription.values()) {
            ids.add(QueryProductDetailsParams.Product.newBuilder()
                .setProductId(plan.product).setProductType(TYPE).build());
        }
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder().setProductList(ids).build();
        client.queryProductDetailsAsync(params, (result, details) -> {
            if (current != req) return;
            if (!ok(result)) { finish(req, "unavailable"); return; }
            Map<Subscription, String> prices = new EnumMap<>(Subscription.class);
            BillingFlowParams.ProductDetailsParams selected = null;
            for (ProductDetails product : details.getProductDetailsList()) {
                Subscription plan = Subscription.fromProduct(product.getProductId());
                if (plan == null || product.getSubscriptionOfferDetails() == null) continue;
                for (ProductDetails.SubscriptionOfferDetails offer : product.getSubscriptionOfferDetails()) {
                    List<ProductDetails.PricingPhase> phases = offer.getPricingPhases().getPricingPhaseList();
                    if (offer.getOfferId() != null || offer.getInstallmentPlanDetails() != null || phases.size() != 1) continue;
                    ProductDetails.PricingPhase price = phases.get(0);
                    if (!plan.matches(offer.getBasePlanId(), price.getBillingPeriod(), price.getPriceAmountMicros(),
                        price.getRecurrenceMode() == ProductDetails.RecurrenceMode.INFINITE_RECURRING)) continue;
                    prices.put(plan, price.getFormattedPrice());
                    if (plan == req.plan) {
                        selected = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(product)
                            .setOfferToken(offer.getOfferToken()).build();
                    }
                }
            }
            if (prices.size() != Subscription.values().length) { finish(req, "unavailable"); return; }
            if (req.action.equals("catalog")) {
                displayed.clear();
                displayed.putAll(prices);
                Map<String, String> reply = new java.util.HashMap<>();
                prices.forEach((plan, price) -> reply.put(plan.plan, price));
                complete(req, "ready", null, null, new JSONObject(reply));
            } else if (selected == null || !prices.equals(displayed) || !activity.hasWindowFocus()
                || SystemClock.elapsedRealtime() - req.started > 25000) {
                // Require a fresh review after any change or interruption.
                finish(req, "unavailable");
            } else {
                BillingFlowParams flow = BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(Collections.singletonList(selected)).build();
                awaitingSheet = true;
                flags.edit().putBoolean(RETRY, true).apply();
                BillingResult launch = client.launchBillingFlow(activity, flow);
                if (!ok(launch)) onPurchasesUpdated(launch, null);
            }
        });
    }

    @Override public void onPurchasesUpdated(BillingResult result, List<Purchase> purchases) {
        if (closed) return;
        Request req = current;
        if (req == null || !awaitingSheet) {
            if (ok(result)) {
                flags.edit().putBoolean(RETRY, true).apply();
                resume();
            }
            return;
        }
        awaitingSheet = false;
        if (result.getResponseCode() == BillingResponseCode.USER_CANCELED) finish(req, "cancelled");
        else if (result.getResponseCode() == BillingResponseCode.ITEM_ALREADY_OWNED) owned(req, false);
        else if (ok(result) && purchases != null && !purchases.isEmpty()) verify(req, purchases);
        else finish(req, "error");
    }

    private void verify(Request req, List<Purchase> purchases) {
        boolean pending = false;
        for (Purchase purchase : purchases) {
            List<String> products = purchase.getProducts();
            Subscription plan = products.size() == 1 ? Subscription.fromProduct(products.get(0)) : null;
            if (plan == null || !activity.getPackageName().equals(purchase.getPackageName())) continue;
            if (purchase.getPurchaseState() == Purchase.PurchaseState.PENDING || purchase.isSuspended()) {
                pending = true;
                continue;
            }
            if (purchase.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            network.execute(() -> {
                try {
                    String expiry = PlayVerifier.verifiedExpiry(plan, purchase.getPurchaseToken());
                    main.post(() -> {
                        if (expiry == null) finish(req, "inactive");
                        else complete(req, "active", plan, expiry, null);
                    });
                } catch (IOException | JSONException failed) {
                    main.post(() -> finish(req, "unavailable"));
                }
            });
            return;
        }
        finish(req, pending ? "pending" : "unavailable");
    }

    private void finish(Request req, String status) {
        complete(req, status, null, null, null);
    }

    private void complete(Request req, String status, Subscription plan, String expiry, JSONObject prices) {
        if (current != req) return;
        awaitingSheet = false;
        current = null;
        main.removeCallbacksAndMessages(null);
        if (status.equals("active") || status.equals("cancelled") || status.equals("inactive")) {
            flags.edit().remove(RETRY).apply();
        }
        if (status.equals("pending")) flags.edit().putBoolean(RETRY, true).apply();
        req.send(status, plan, expiry, prices);
    }

    void close() {
        closed = true;
        current = null;
        main.removeCallbacksAndMessages(null);
        network.shutdown();
        if (client != null) client.endConnection();
    }
}
