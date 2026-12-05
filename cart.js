// Shopping cart. Each customer has their own cart.

const Cart = {
  read: function () {
    var user = Users.current();
    if (!user) return {};
    return Store.read(KEY.cart(user.email), {});
  },

  write: function (cart) {
    var user = Users.current();
    if (user) Store.write(KEY.cart(user.email), cart);
  },

  items: function () {
    var cart = this.read();
    var ids = Object.keys(cart);
    var result = [];

    for (var i = 0; i < ids.length; i++) {
      var product = Products.find(ids[i]);
      if (product) result.push({ product: product, qty: cart[ids[i]] });
    }
    return result;
  },

  count: function () {
    var items = this.items();
    var total = 0;
    for (var i = 0; i < items.length; i++) total += items[i].qty;
    return total;
  },

  total: function () {
    var items = this.items();
    var total = 0;
    for (var i = 0; i < items.length; i++) {
      total += items[i].product.price * items[i].qty;
    }
    return total;
  },

  qty: function (id) {
    return this.read()[id] || 0;
  },

  add: function (id) {
    if (!Users.current()) {
      return { ok: false, needLogin: true, message: "Please log in to add items to your cart." };
    }

    var product = Products.find(id);
    if (!product) return { ok: false, message: "This product is no longer available." };
    if (product.stock <= 0) return { ok: false, message: "Sorry, this product is sold out." };

    return this.setQty(id, this.qty(id) + 1);
  },

  setQty: function (id, qty) {
    var product = Products.find(id);

    if (!product) {
      this.remove(id);
      return { ok: false, message: "This product is no longer available." };
    }

    if (qty < 1) {
      this.remove(id);
      return { ok: true };
    }

    if (qty > product.stock) {
      return { ok: false, message: "The shop only has " + product.stock + " of this product left." };
    }

    var cart = this.read();
    cart[id] = qty;
    this.write(cart);
    return { ok: true };
  },

  remove: function (id) {
    var cart = this.read();
    delete cart[id];
    this.write(cart);
  },

  clear: function () {
    this.write({});
  },

  fixToStock: function () {
    var items = this.items();
    var messages = [];

    for (var i = 0; i < items.length; i++) {
      var product = items[i].product;
      var qty = items[i].qty;

      if (qty > product.stock) {
        this.setQty(product.id, product.stock);
        if (product.stock > 0) {
          messages.push(product.name + ": only " + product.stock + " left. Your cart quantity was reduced.");
        } else {
          messages.push(product.name + " is sold out and was removed from your cart.");
        }
      }
    }
    return messages;
  }
};
