// make-hash.js
const bcrypt = require("bcryptjs");

(async () => {
  const hash = await bcrypt.hash("admin123", 10); // 10 = salt rounds
  console.log("Hash for admin123:", hash);
})();
