// Account registration, login and logout.
// Passwords are saved as a secure hash, not as plain text.

function bytesToHex(bytes) {
  var result = "";
  for (var i = 0; i < bytes.length; i++) {
    result += bytes[i].toString(16).padStart(2, "0");
  }
  return result;
}

function hexToBytes(text) {
  var result = [];
  for (var i = 0; i < text.length; i += 2) {
    result.push(parseInt(text.substring(i, i + 2), 16));
  }
  return new Uint8Array(result);
}

async function hashPassword(password, salt) {
  var key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  var result = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: hexToBytes(salt),
      iterations: 150000,
      hash: "SHA-256"
    },
    key,
    256
  );

  return bytesToHex(new Uint8Array(result));
}

const Users = {
  all: function () {
    return Store.read(KEY.users, {});
  },

  find: function (email) {
    var users = this.all();
    return users[email.toLowerCase()] || null;
  },

  isAdminEmail: function (email) {
    return email.toLowerCase() === CONFIG.admin.email.toLowerCase();
  },

  current: function () {
    return Store.read(KEY.session, null);
  },

  isAdmin: function () {
    var user = this.current();
    return user !== null && user.role === "admin";
  },

  register: async function (details) {
    var email = details.email.toLowerCase();

    if (this.isAdminEmail(email) || this.find(email)) {
      return { ok: false, message: "This email already has an account. Please log in." };
    }

    var saltBytes = crypto.getRandomValues(new Uint8Array(16));
    var salt = bytesToHex(saltBytes);
    var passwordHash = await hashPassword(details.password, salt);

    var users = this.all();
    users[email] = {
      name: details.name,
      email: email,
      phone: details.phone,
      salt: salt,
      hash: passwordHash,
      createdAt: Date.now()
    };

    if (!Store.write(KEY.users, users)) {
      return { ok: false, message: "Could not save the account. Browser storage may be full." };
    }

    return { ok: true };
  },

  login: async function (email, password) {
    email = email.toLowerCase();

    var session = null;

    if (this.isAdminEmail(email)) {
      if (password === CONFIG.admin.password) {
        session = {
          name: CONFIG.admin.name,
          email: CONFIG.admin.email,
          role: "admin"
        };
      }
    } else {
      var user = this.find(email);

      if (user) {
        var passwordHash = await hashPassword(password, user.salt);

        if (passwordHash === user.hash) {
          session = {
            name: user.name,
            email: user.email,
            role: "customer"
          };
        }
      }
    }

    if (session) {
      Store.write(KEY.session, session);
    }

    return session;
  },

  logout: function () {
    Store.remove(KEY.session);
  }
};
