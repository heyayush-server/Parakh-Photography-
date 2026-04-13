const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    db.serialize(() => {
      // Inquiries Table
      db.run(`CREATE TABLE IF NOT EXISTS inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        phone TEXT,
        email TEXT,
        service TEXT,
        message TEXT,
        source TEXT,
        status TEXT DEFAULT 'New',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      // Portfolio Table
      db.run(`CREATE TABLE IF NOT EXISTS portfolio (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        category TEXT,
        style TEXT, /* s1, s2, s8, etc., for bento grid */
        imgUrl TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        // Insert demo data if empty
        db.get('SELECT COUNT(*) as count FROM portfolio', (err, row) => {
          if (row.count === 0) {
            const demoItems = [
              {cat:'wedding', title:'The Royal Baraat', img:'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=85', style:'s2'},
              {cat:'wedding', title:'Sacred Mehndi', img:'https://images.unsplash.com/photo-1519741947484-8b1c50ac27d5?w=800&q=85', style:'s4'},
              {cat:'wedding', title:'Mandap Rituals', img:'https://images.unsplash.com/photo-1611520189462-6cd14866736e?w=800&q=85', style:'s1'},
              {cat:'wedding', title:'Golden Vows', img:'https://images.unsplash.com/photo-1604604994333-f1b0e9471186?w=800&q=85', style:'s3'},
              {cat:'fashion', title:'Silk & Gold', img:'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800&q=85', style:'s4'},
              {cat:'fashion', title:'Urban Kurta', img:'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&q=85', style:'s5'},
              {cat:'fashion', title:'Bridal Editorial', img:'https://images.unsplash.com/photo-1618498082410-b4aa22193b38?w=800&q=85', style:'s2'},
              {cat:'fashion', title:'Lehenga Dreams', img:'https://images.unsplash.com/photo-1594938298603-c8148c4b984f?w=800&q=85', style:'s6'},
              {cat:'portrait', title:'Inner Light', img:'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=85', style:'s8'},
              {cat:'portrait', title:'Rajasthani Soul', img:'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800&q=85', style:'s7'},
              {cat:'portrait', title:'Classical Grace', img:'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?w=800&q=85', style:'s2'},
              {cat:'landscape', title:'Varanasi Ghats', img:'https://images.unsplash.com/photo-1561361058-c24e020f9d37?w=800&q=85', style:'s1'},
              {cat:'landscape', title:'Taj at Dawn', img:'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=85', style:'s6'},
              {cat:'landscape', title:'Desert Dunes', img:'https://images.unsplash.com/photo-1477587458883-47145ed31459?w=800&q=85', style:'s3'},
              {cat:'food', title:'Flavours of India', img:'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?w=800&q=85', style:'s3'},
              {cat:'food', title:'Street Stories', img:'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=800&q=85', style:'s5'},
              {cat:'food', title:'Spice Market', img:'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=85', style:'s2'},
              {cat:'product', title:'Heritage Jewels', img:'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800&q=85', style:'s6'},
            ];
            const stmt = db.prepare('INSERT INTO portfolio (title, category, style, imgUrl) VALUES (?, ?, ?, ?)');
            demoItems.forEach(item => stmt.run(item.title, item.cat, item.style, item.img));
            stmt.finalize();
          }
        });
      });

      // Pricing Table
      db.run(`CREATE TABLE IF NOT EXISTS pricing (
        service TEXT PRIMARY KEY,
        price INTEGER,
        hidden BOOLEAN
      )`, (err) => {
        db.get('SELECT COUNT(*) as count FROM pricing', (err, row) => {
          if (row.count === 0) {
            const stmts = [
              ['wedding', 25000, 1],
              ['fashion', 12000, 1],
              ['product', 8000, 1],
              ['food', 6000, 1],
              ['portrait', 5000, 1],
              ['landscape', 10000, 1],
              ['academy', 15000, 0]
            ];
            const stmt = db.prepare('INSERT INTO pricing (service, price, hidden) VALUES (?, ?, ?)');
            stmts.forEach(s => stmt.run(s[0], s[1], s[2]));
            stmt.finalize();
          }
        });
      });

      // Settings Table (for Academy seats)
      db.run(`CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )`, (err) => {
        db.get('SELECT COUNT(*) as count FROM settings', (err, row) => {
          if (row.count === 0) {
            db.run('INSERT INTO settings (key, value) VALUES ("academy_seats", "5")');
            db.run('INSERT INTO settings (key, value) VALUES ("marquee_bar", "true")');
          }
        });
      });

    });
  }
});

module.exports = db;
