const { petCard, toPng } = require('../lib/scene');

// GET /api/pet?sp=api&st=2&n=Momo&lvl=12&full=80&joy=70&en=50&xpin=40&w=3&l=1&mood=happy&t=14:05:00&fx=evo
module.exports = (req, res) => {
  try {
    const svg = petCard(req.query || {});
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
