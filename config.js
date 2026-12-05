// Settings you can change. Nothing else needs editing for these.
const CONFIG = {
  // Admin account. Change the password before publishing the site.
  admin: { name: "Admin", email: "admin@gmail.com", password: "Ducninja123@" },

  address: "No. 11, Alley 804 Bach Dang, Hong Ha, Hanoi",

  // Contact methods shown on the website. Leave a value as "" to hide it.
  contact: {
    phone: "0982942007",
    zalo: "0982942007",   // Zalo phone number
    facebook: "https://www.facebook.com/profile.php?id=61586426667365",         // full link, for example "https://www.facebook.com/yourpage"
    discord: "https://discord.com/users/813285154323038208",          // invite link, for example "https://discord.gg/yourcode"
  },

  // Bank transfer (shown as a QR code with the exact amount and the order id as the message).
  // Fill in all four values to turn it on. Leave them empty to offer cash on delivery only.
  //   bankId       VietQR bank code, for example "vcb" (Vietcombank), "mb" (MB Bank), "tcb" (Techcombank), "acb" (ACB), or the 6-digit bank BIN
  //   bankName     name shown to the customer, for example "Vietcombank"
  bank: { bankId: "", bankName: "", accountNo: "", accountName: "" },

  // Logo files (light and dark theme). Replace the files in images/ to change the logo.
  logo: { light: "images/logo.png", dark: "images/logo-dark.png" },

  // Photo for the home page banner, for example "images/hero.jpg". "" shows a sample listing.
  heroImage: "",

  // Stock used for a product that has no stock number.
  defaultStock: 1,
};
