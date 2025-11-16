'use client';

import { useState } from 'react';

const defaultForm = {
  title: 'Visualisation personnalisée',
  expression: 'sin(x) * cos(x / 3)',
  xMin: -10,
  xMax: 10,
  points: 400,
  color: '#6366f1',
  backgroundColor: '#ffffff',
  grid: true,
  graphType: 'line',
  yMin: '',
  yMax: ''
};

const graphTypes = [
  { value: 'line', label: 'Courbe lisse' },
  { value: 'scatter', label: 'Nuage de points' },
  { value: 'bar', label: 'Histogramme continu' }
];

export default function Page() {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [image, setImage] = useState('');
  const [metadata, setMetadata] = useState(null);

  const handleChange = (key) => (event) => {
    const value = event.target.type === 'checkbox'
      ? event.target.checked
      : event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleNumberChange = (key) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setImage('');
    setMetadata(null);

    try {
      const response = await fetch('/api/generate-graph', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...form,
          xMin: Number(form.xMin),
          xMax: Number(form.xMax),
          points: Number(form.points),
          yMin: form.yMin === '' ? null : Number(form.yMin),
          yMax: form.yMax === '' ? null : Number(form.yMax)
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "Impossible de générer le graphique.");
      }

      const payload = await response.json();
      setImage(payload.image);
      setMetadata(payload.meta);
    } catch (err) {
      setError(err.message || 'Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <h1>Graphique paramétrable en Python</h1>
      <p className="lead">
        Définissez une fonction mathématique, ajustez les paramètres et obtenez un graphique généré
        dynamiquement par une fonction Python (matplotlib).
      </p>

      <form onSubmit={handleSubmit}>
        <section>
          <h2 className="section-title">Fonction</h2>
          <fieldset>
            <label>
              Titre du graphique
              <input
                type="text"
                value={form.title}
                onChange={handleChange('title')}
                placeholder="Titre"
                required
              />
            </label>
            <label>
              Expression (utilisez x comme variable)
              <textarea
                value={form.expression}
                onChange={handleChange('expression')}
                rows={2}
                placeholder="ex: sin(x) * cos(x/3)"
                required
              />
            </label>
            <small>
              Fonctions disponibles: sin, cos, tan, exp, log, sqrt, abs, sign, sinc, etc. Vous pouvez
              également utiliser les constantes pi et e.
            </small>
          </fieldset>
        </section>

        <section>
          <h2 className="section-title">Domaine et axes</h2>
          <fieldset>
            <label>
              Limite minimale (x min)
              <input
                type="number"
                step="any"
                value={form.xMin}
                onChange={handleNumberChange('xMin')}
                required
              />
            </label>
            <label>
              Limite maximale (x max)
              <input
                type="number"
                step="any"
                value={form.xMax}
                onChange={handleNumberChange('xMax')}
                required
              />
            </label>
            <label>
              Nombre de points
              <input
                type="number"
                min="10"
                max="2000"
                value={form.points}
                onChange={handleNumberChange('points')}
                required
              />
            </label>
            <label>
              Valeur minimale de l'axe Y (optionnelle)
              <input
                type="number"
                step="any"
                value={form.yMin}
                onChange={handleNumberChange('yMin')}
                placeholder="Automatique"
              />
            </label>
            <label>
              Valeur maximale de l'axe Y (optionnelle)
              <input
                type="number"
                step="any"
                value={form.yMax}
                onChange={handleNumberChange('yMax')}
                placeholder="Automatique"
              />
            </label>
          </fieldset>
        </section>

        <section>
          <h2 className="section-title">Apparence</h2>
          <fieldset>
            <label>
              Type de graphique
              <select value={form.graphType} onChange={handleChange('graphType')}>
                {graphTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Couleur principale
              <input type="color" value={form.color} onChange={handleChange('color')} />
            </label>
            <label>
              Couleur de fond
              <input type="color" value={form.backgroundColor} onChange={handleChange('backgroundColor')} />
            </label>
            <label style={{ flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
              <input
                type="checkbox"
                checked={form.grid}
                onChange={handleChange('grid')}
              />
              Afficher la grille
            </label>
          </fieldset>
        </section>

        <button type="submit" disabled={loading}>
          {loading ? 'Génération en cours...' : 'Générer le graphique'}
        </button>
      </form>

      <div className="output-container">
        {error && <div className="error-message">{error}</div>}
        {image && (
          <div className="output-card">
            <h2>Résultat</h2>
            {metadata && (
              <p>
                Type: <strong>{metadata.graphTypeLabel}</strong> • Intervalle: [{metadata.domain.join(', ')}] • Points:{' '}
                {metadata.points}
              </p>
            )}
            <img className="graph-image" src={`data:image/png;base64,${image}`} alt="Graphique généré" />
          </div>
        )}
      </div>
    </main>
  );
}
