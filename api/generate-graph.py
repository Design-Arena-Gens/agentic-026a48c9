import base64
import io
import json
from typing import Any, Dict

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

ALLOWED_FUNCTIONS = {
    'sin': np.sin,
    'cos': np.cos,
    'tan': np.tan,
    'arcsin': np.arcsin,
    'arccos': np.arccos,
    'arctan': np.arctan,
    'sinh': np.sinh,
    'cosh': np.cosh,
    'tanh': np.tanh,
    'exp': np.exp,
    'log': np.log,
    'log10': np.log10,
    'sqrt': np.sqrt,
    'abs': np.abs,
    'sign': np.sign,
    'floor': np.floor,
    'ceil': np.ceil,
    'round': np.round,
    'sinc': np.sinc,
}

CONSTANTS = {
    'pi': np.pi,
    'e': np.e,
}

GRAPH_TYPE_LABELS = {
    'line': 'Courbe lisse',
    'scatter': 'Nuage de points',
    'bar': 'Histogramme continu',
}


def _evaluate_expression(expression: str, x: np.ndarray) -> np.ndarray:
    safe_locals: Dict[str, Any] = {**ALLOWED_FUNCTIONS, **CONSTANTS, 'x': x}
    try:
        result = eval(expression, {"__builtins__": {}}, safe_locals)
    except Exception as exc:  # noqa: BLE001
        raise ValueError("Expression mathématique invalide") from exc

    if isinstance(result, (int, float)):
        return np.full_like(x, float(result), dtype=np.float64)

    array = np.asarray(result, dtype=np.float64)
    if array.shape != x.shape:
        raise ValueError("L'expression doit retourner une valeur scalaire ou un tableau de même taille que x.")

    if not np.all(np.isfinite(array)):
        raise ValueError("L'expression génère des valeurs non finies.")

    return array


def _build_payload(image_data: bytes, meta: Dict[str, Any]) -> Dict[str, Any]:
    return {
        'statusCode': 200,
        'headers': {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store'
        },
        'body': json.dumps({
            'image': base64.b64encode(image_data).decode('utf-8'),
            'meta': meta
        })
    }


def _build_error(message: str, status: int = 400) -> Dict[str, Any]:
    return {
        'statusCode': status,
        'headers': {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store'
        },
        'body': json.dumps({'error': message})
    }


def handler(request):
    try:
        payload = json.loads(request.body.decode('utf-8') if request.body else '{}')
    except json.JSONDecodeError:
        return _build_error('Le corps de la requête doit être au format JSON valide.')

    expression = payload.get('expression', '').strip()
    title = payload.get('title', 'Graphique')
    x_min = payload.get('xMin', -10)
    x_max = payload.get('xMax', 10)
    points = payload.get('points', 200)
    graph_type = payload.get('graphType', 'line')
    color = payload.get('color', '#2563eb')
    background_color = payload.get('backgroundColor', '#ffffff')
    grid = bool(payload.get('grid', True))
    y_min = payload.get('yMin')
    y_max = payload.get('yMax')

    if not expression:
        return _build_error("Veuillez fournir une expression mathématique.")

    if not isinstance(points, int):
        try:
            points = int(points)
        except (TypeError, ValueError):
            return _build_error('Le nombre de points doit être un entier.')

    if points < 10 or points > 5000:
        return _build_error('Le nombre de points doit être compris entre 10 et 5000.')

    try:
        x_min = float(x_min)
        x_max = float(x_max)
    except (TypeError, ValueError):
        return _build_error('Les limites du domaine doivent être numériques.')

    if x_min >= x_max:
        return _build_error('La limite minimale doit être strictement inférieure à la limite maximale.')

    if graph_type not in GRAPH_TYPE_LABELS:
        return _build_error("Type de graphique non supporté.")

    x_values = np.linspace(x_min, x_max, points)

    try:
        y_values = _evaluate_expression(expression, x_values)
    except ValueError as exc:
        return _build_error(str(exc))

    fig, ax = plt.subplots(figsize=(8, 5), dpi=160)
    fig.patch.set_facecolor(background_color)
    ax.set_facecolor(background_color)

    if graph_type == 'line':
        ax.plot(x_values, y_values, color=color, linewidth=2.2)
    elif graph_type == 'scatter':
        ax.scatter(x_values, y_values, color=color, s=16)
    elif graph_type == 'bar':
        width = (x_max - x_min) / max(points - 1, 1) * 0.9
        ax.bar(x_values, y_values, color=color, width=width, align='center', edgecolor=color)

    ax.set_title(title)
    ax.set_xlabel('x')
    ax.set_ylabel('y')

    if y_min is not None and y_max is not None:
        try:
            ax.set_ylim(float(y_min), float(y_max))
        except (TypeError, ValueError):
            plt.close(fig)
            return _build_error("Les limites de l'axe Y doivent être numériques.")
    elif y_min is not None or y_max is not None:
        try:
            lower = float(y_min) if y_min is not None else np.min(y_values)
            upper = float(y_max) if y_max is not None else np.max(y_values)
            ax.set_ylim(lower, upper)
        except (TypeError, ValueError):
            plt.close(fig)
            return _build_error("Les limites de l'axe Y doivent être numériques.")

    if grid:
        ax.grid(True, which='both', linestyle='--', linewidth=0.7, alpha=0.6)

    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)

    buffer = io.BytesIO()
    plt.tight_layout()
    fig.savefig(buffer, format='png', dpi=160)
    plt.close(fig)
    buffer.seek(0)

    meta = {
        'graphType': graph_type,
        'graphTypeLabel': GRAPH_TYPE_LABELS[graph_type],
        'domain': [x_min, x_max],
        'points': points,
        'expression': expression,
    }

    return _build_payload(buffer.read(), meta)
