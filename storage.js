// Save and read data from the browser.
const Store = {
  read: function (key, defaultValue) {
    try {
      var data = localStorage.getItem(key);
      if (data === null) return defaultValue;
      return JSON.parse(data);
    } catch (error) {
      return defaultValue;
    }
  },

  write: function (key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  },

  remove: function (key) {
    localStorage.removeItem(key);
  }
};

// Names used to save information.
const KEY = {
  users: "lg_users",
  session: "lg_session",
  products: "lg_products",
  orders: "lg_orders",
  theme: "lg_theme",
  cart: function (email) {
    return "lg_cart:" + email.toLowerCase();
  }
};
