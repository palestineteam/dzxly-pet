const { battleCard, toPng } = require('../lib/scene');

// GET /api/battle?asp=api&ast=2&an=Momo&alvl=12&ahp=60&ao=Dzxly&bsp=air&bst=1&bn=Koko&blvl=9&bhp=0&bo=Budi&win=a
module.exports = (req, res) => {
  try {
    const svg = battleCard(req.query || {});
    if (req.query && req.query.svg) {
      res.setHeader('Content-Type', 'image/svg+xml');
      return res.status(200).send(svg);
    }
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60');
    res.status(200).send(toPng(svg));
  } catch (e) {
    res.status(500).json({ error: String(e && e.message) });
  }
};
