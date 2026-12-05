// Order creation and order status management.

const ORDER_STATUSES = ["New", "Confirmed", "Delivered", "Cancelled"];

const NEXT_STATUS = {
  New: ["Confirmed", "Cancelled"],
  Confirmed: ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: []
};

const PAYMENT_METHODS = {
  cod: "Cash on delivery",
  bank: "Bank transfer"
};

const Orders = {
  bankAvailable: function () {
    var bank = CONFIG.bank;
    return !!(bank && bank.bankId && bank.accountNo && bank.accountName);
  },

  all: function () {
    return Store.read(KEY.orders, []);
  },

  forUser: function (email) {
    var orders = this.all();
    return orders.filter(function (order) {
      return order.customer.email === email.toLowerCase();
    });
  },

  place: function (details) {
    var user = Users.current();

    if (!user) return { ok: false, message: "Please log in to place an order." };

    if (!PAYMENT_METHODS[details.paymentMethod]) {
      return { ok: false, message: "Please choose a payment method." };
    }

    if (details.paymentMethod === "bank" && !this.bankAvailable()) {
      return { ok: false, message: "Bank transfer is not available." };
    }

    var items = Cart.items();
    if (items.length === 0) return { ok: false, message: "Your cart is empty." };

    // Check stock again before creating the order.
    for (var i = 0; i < items.length; i++) {
      if (items[i].qty > items[i].product.stock) {
        return {
          ok: false,
          message: "Only " + items[i].product.stock + " of " + items[i].product.name + " left. Please update your cart."
        };
      }
    }

    var orders = this.all();
    var orderItems = [];

    for (var j = 0; j < items.length; j++) {
      var item = items[j];
      orderItems.push({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        qty: item.qty,
        subtotal: item.product.price * item.qty
      });
    }

    var order = {
      id: "LG" + String(orders.length + 1).padStart(4, "0"),
      createdAt: Date.now(),
      status: "New",
      customer: {
        name: details.name,
        phone: details.phone,
        email: user.email.toLowerCase()
      },
      address: details.address,
      note: details.note,
      payment: { method: details.paymentMethod, paid: false },
      items: orderItems,
      total: Cart.total()
    };

    orders.unshift(order);

    if (!Store.write(KEY.orders, orders)) {
      return { ok: false, message: "Could not save the order. Browser storage may be full." };
    }

    for (var k = 0; k < items.length; k++) {
      Products.changeStock(items[k].product.id, -items[k].qty);
    }

    Cart.clear();
    return { ok: true, order: order };
  },

  setStatus: function (id, status) {
    var orders = this.all();
    var order = null;

    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === id) {
        order = orders[i];
        break;
      }
    }

    if (!order || NEXT_STATUS[order.status].indexOf(status) === -1) return false;

    if (status === "Cancelled") {
      for (var j = 0; j < order.items.length; j++) {
        Products.changeStock(order.items[j].productId, order.items[j].qty);
      }
    }

    if (status === "Delivered" && order.payment.method === "cod") {
      order.payment.paid = true;
    }

    order.status = status;
    return Store.write(KEY.orders, orders);
  },

  markPaid: function (id) {
    var orders = this.all();

    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === id && orders[i].status !== "Cancelled") {
        orders[i].payment.paid = true;
        return Store.write(KEY.orders, orders);
      }
    }
    return false;
  }
};
