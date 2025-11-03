import * as tf from '@tensorflow/tfjs-node';
import { logger } from '../../../../backend/src/utils/logger.js';

export class ModelEvaluator {
  constructor(model, config) {
    this.model = model;
    this.config = config;
  }

  /**
   * Evaluar modelo completo
   */
  async evaluate(testData) {
    logger.info('🔍 Running comprehensive model evaluation...');

    const xs = tf.tensor2d(testData.features);
    const ys = tf.tensor2d(testData.labels);

    try {
      // Evaluación básica
      const evaluation = await this.model.evaluate(xs, ys);
      const loss = await evaluation[0].data();
      const accuracy = await evaluation[1].data();

      // Predicciones
      const predictions = await this.model.predict(xs);
      const predsArray = await predictions.argMax(-1).data();
      const labelsArray = await ys.argMax(-1).data();

      // Métricas avanzadas
      const confusionMatrix = this.calculateConfusionMatrix(
        Array.from(labelsArray),
        Array.from(predsArray)
      );

      const perClassMetrics = this.calculatePerClassMetrics(confusionMatrix);
      
      const overallMetrics = this.calculateOverallMetrics(
        Array.from(labelsArray),
        Array.from(predsArray)
      );

      // Analizar predicciones por clase
      const classDistribution = this.analyzeClassDistribution(
        Array.from(labelsArray),
        Array.from(predsArray)
      );

      // Limpiar tensores
      evaluation.forEach(t => t.dispose());
      predictions.dispose();

      const results = {
        loss: loss[0],
        accuracy: accuracy[0],
        confusionMatrix,
        perClassMetrics,
        ...overallMetrics,
        classDistribution,
        testSamples: testData.features.length
      };

      this.logEvaluationResults(results);

      return results;

    } finally {
      xs.dispose();
      ys.dispose();
    }
  }

  /**
   * Calcular matriz de confusión
   */
  calculateConfusionMatrix(trueLabels, predictions) {
    const numClasses = this.config.outputLabels.length;
    const matrix = Array(numClasses).fill(0).map(() => Array(numClasses).fill(0));

    for (let i = 0; i < trueLabels.length; i++) {
      matrix[trueLabels[i]][predictions[i]]++;
    }

    return matrix;
  }

  /**
   * Calcular métricas por clase
   */
  calculatePerClassMetrics(confusionMatrix) {
    const numClasses = confusionMatrix.length;
    const metrics = [];

    for (let i = 0; i < numClasses; i++) {
      const tp = confusionMatrix[i][i];
      const fp = confusionMatrix.reduce((sum, row, idx) => 
        idx !== i ? sum + row[i] : sum, 0);
      const fn = confusionMatrix[i].reduce((sum, val, idx) => 
        idx !== i ? sum + val : sum, 0);
      const tn = confusionMatrix.reduce((sum, row, rowIdx) => 
        sum + row.reduce((rowSum, val, colIdx) => 
          rowIdx !== i && colIdx !== i ? rowSum + val : rowSum, 0), 0);

      const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
      const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
      const f1Score = precision + recall > 0 ? 
        2 * (precision * recall) / (precision + recall) : 0;
      const specificity = tn + fp > 0 ? tn / (tn + fp) : 0;

      metrics.push({
        class: this.config.outputLabels[i],
        precision: precision,
        recall: recall,
        f1Score: f1Score,
        specificity: specificity,
        support: tp + fn,
        truePositives: tp,
        falsePositives: fp,
        falseNegatives: fn,
        trueNegatives: tn
      });
    }

    return metrics;
  }

  /**
   * Calcular métricas globales
   */
  calculateOverallMetrics(trueLabels, predictions) {
    const numClasses = this.config.outputLabels.length;
    
    // Macro-averaged metrics
    const confMatrix = this.calculateConfusionMatrix(trueLabels, predictions);
    const perClass = this.calculatePerClassMetrics(confMatrix);
    
    const macroPrecision = perClass.reduce((sum, m) => sum + m.precision, 0) / numClasses;
    const macroRecall = perClass.reduce((sum, m) => sum + m.recall, 0) / numClasses;
    const macroF1 = perClass.reduce((sum, m) => sum + m.f1Score, 0) / numClasses;

    // Weighted metrics
    const totalSupport = perClass.reduce((sum, m) => sum + m.support, 0);
    const weightedPrecision = perClass.reduce((sum, m) => 
      sum + (m.precision * m.support), 0) / totalSupport;
    const weightedRecall = perClass.reduce((sum, m) => 
      sum + (m.recall * m.support), 0) / totalSupport;
    const weightedF1 = perClass.reduce((sum, m) => 
      sum + (m.f1Score * m.support), 0) / totalSupport;

    return {
      precision: weightedPrecision,
      recall: weightedRecall,
      f1Score: weightedF1,
      macroPrecision,
      macroRecall,
      macroF1,
      weightedPrecision,
      weightedRecall,
      weightedF1
    };
  }

  /**
   * Analizar distribución de clases
   */
  analyzeClassDistribution(trueLabels, predictions) {
    const distribution = {
      true: {},
      predicted: {}
    };

    this.config.outputLabels.forEach((label, idx) => {
      distribution.true[label] = trueLabels.filter(l => l === idx).length;
      distribution.predicted[label] = predictions.filter(p => p === idx).length;
    });

    return distribution;
  }

  /**
   * Calcular ROC-AUC para clasificación multi-clase
   */
  async calculateROCAUC(testData) {
    const xs = tf.tensor2d(testData.features);
    const ys = tf.tensor2d(testData.labels);

    try {
      const predictions = await this.model.predict(xs);
      const predsArray = await predictions.array();
      const labelsArray = await ys.array();

      const aucScores = [];

      for (let classIdx = 0; classIdx < this.config.outputLabels.length; classIdx++) {
        const classScores = predsArray.map(pred => pred[classIdx]);
        const classLabels = labelsArray.map(label => label[classIdx]);
        
        const auc = this.calculateAUC(classLabels, classScores);
        aucScores.push({
          class: this.config.outputLabels[classIdx],
          auc
        });
      }

      predictions.dispose();

      return aucScores;

    } finally {
      xs.dispose();
      ys.dispose();
    }
  }

  /**
   * Calcular AUC para una clase
   */
  calculateAUC(labels, scores) {
    const pairs = labels.map((label, idx) => ({ label, score: scores[idx] }))
      .sort((a, b) => b.score - a.score);

    let positives = 0;
    let negatives = 0;
    let auc = 0;
    let previousScore = -Infinity;
    let falsePositives = 0;
    let truePositives = 0;

    for (const pair of pairs) {
      if (pair.score !== previousScore) {
        auc += (truePositives / (positives || 1)) * falsePositives;
        previousScore = pair.score;
      }

      if (pair.label === 1) {
        positives++;
        truePositives++;
      } else {
        negatives++;
        falsePositives++;
      }
    }

    auc += (truePositives / (positives || 1)) * falsePositives;
    return auc / ((positives || 1) * (negatives || 1));
  }

  /**
   * Logging de resultados
   */
  logEvaluationResults(results) {
    logger.info('\n📊 ===== EVALUATION RESULTS =====');
    logger.info(`Overall Accuracy: ${(results.accuracy * 100).toFixed(2)}%`);
    logger.info(`Overall Loss: ${results.loss.toFixed(4)}`);
    logger.info(`Weighted F1-Score: ${(results.f1Score * 100).toFixed(2)}%`);
    logger.info(`Macro F1-Score: ${(results.macroF1 * 100).toFixed(2)}%`);
    
    logger.info('\n📈 Per-Class Metrics:');
    results.perClassMetrics.forEach(metric => {
      logger.info(`\n  ${metric.class}:`);
      logger.info(`    Precision: ${(metric.precision * 100).toFixed(2)}%`);
      logger.info(`    Recall: ${(metric.recall * 100).toFixed(2)}%`);
      logger.info(`    F1-Score: ${(metric.f1Score * 100).toFixed(2)}%`);
      logger.info(`    Support: ${metric.support} samples`);
    });

    logger.info('\n🎯 Confusion Matrix:');
    this.logConfusionMatrix(results.confusionMatrix);
    logger.info('================================\n');
  }

  /**
   * Log formatted confusion matrix
   */
  logConfusionMatrix(matrix) {
    const labels = this.config.outputLabels.map(l => l.substring(0, 8));
    const colWidth = 10;

    // Header
    let header = ''.padEnd(colWidth);
    labels.forEach(label => {
      header += label.padEnd(colWidth);
    });
    logger.info(header);
    logger.info('-'.repeat(header.length));

    // Rows
    matrix.forEach((row, idx) => {
      let line = labels[idx].padEnd(colWidth);
      row.forEach(val => {
        line += val.toString().padEnd(colWidth);
      });
      logger.info(line);
    });
  }

  /**
   * Generar reporte visual de métricas
   */
  generateMetricsVisualization(results) {
    const bars = {
      accuracy: this.createBar(results.accuracy, 'Accuracy'),
      precision: this.createBar(results.precision, 'Precision'),
      recall: this.createBar(results.recall, 'Recall'),
      f1Score: this.createBar(results.f1Score, 'F1-Score')
    };

    return bars;
  }

  /**
   * Crear barra visual para métrica
   */
  createBar(value, label) {
    const barLength = 50;
    const filled = Math.round(value * barLength);
    const empty = barLength - filled;
    
    return `${label.padEnd(12)} [${'█'.repeat(filled)}${' '.repeat(empty)}] ${(value * 100).toFixed(1)}%`;
  }
}