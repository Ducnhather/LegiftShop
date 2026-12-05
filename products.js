// Product information and stock management.

const COLLECTIONS = [
  { key: "like", label: "Like-new 99%", test: function (p) { return p.condition >= 99; } },
  { key: "wireless", label: "Wireless mice", test: function (p) { return p.category === "Mice" && /wireless|dongle|8k/i.test(p.name + " " + p.note); } },
  { key: "hall", label: "Hall-effect keyboards", test: function (p) { return /wooting|magnetic|\bHE\b/i.test(p.name + " " + p.note); } },
  { key: "cheap", label: "Under 1.5M₫", test: function (p) { return p.price <= 1500000; } },
  { key: "sale", label: "On sale", test: function (p) { return p.oldPrice > 0; } }
];

const Products = {
  changes: function () {
    return Store.read(KEY.products, {});
  },

  all: function () {
    var changes = this.changes();
    var result = [];
    var seedIds = [];

    for (var i = 0; i < SEED_PRODUCTS.length; i++) {
      var product = SEED_PRODUCTS[i];
      seedIds.push(product.id);
      result.push(Object.assign({ stock: CONFIG.defaultStock }, product, changes[product.id] || {}));
    }

    var addedIds = Object.keys(changes);
    var added = [];

    for (var j = 0; j < addedIds.length; j++) {
      var id = addedIds[j];
      if (seedIds.indexOf(id) === -1) {
        added.push(Object.assign({ stock: CONFIG.defaultStock, oldPrice: 0, id: id }, changes[id]));
      }
    }

    added.sort(function (a, b) { return (b.addedAt || 0) - (a.addedAt || 0); });
    result = added.concat(result);

    return result.filter(function (p) { return !p.deleted; });
  },

  find: function (id) {
    var products = this.all();
    for (var i = 0; i < products.length; i++) {
      if (products[i].id === id) return products[i];
    }
    return null;
  },

  categories: function () {
    var products = this.all();
    var categories = [];

    for (var i = 0; i < products.length; i++) {
      if (categories.indexOf(products[i].category) === -1) {
        categories.push(products[i].category);
      }
    }
    return categories;
  },

  save: function (product) {
    var changes = this.changes();
    changes[product.id] = Object.assign({}, changes[product.id] || {}, product);
    return Store.write(KEY.products, changes);
  },

  remove: function (id) {
    return this.save({ id: id, deleted: true });
  },

  changeStock: function (id, amount) {
    var product = this.find(id);
    if (product) {
      this.save({ id: id, stock: Math.max(0, product.stock + amount) });
    }
  },

  discountPercent: function (product) {
    if (!product.oldPrice || product.oldPrice <= 0) return 0;
    return Math.round((1 - product.price / product.oldPrice) * 100);
  }
};
